import { capture } from '../cli/exec.js'
import { randomUUID } from 'node:crypto'
import { constants } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { copyFile, mkdir, open, realpath } from 'node:fs/promises'
import { dirname, isAbsolute, join, relative } from 'node:path'
import { parseDocument } from 'yaml'
import type { LeaderWork, ReflexCore } from '../core.js'
import type { ProgramManifest } from '../helper/protocol.js'
import { ProgramsState } from '../helper/programs.js'
import { reflexPaths } from '../paths.js'
import { parseRules } from '../rules/loader.js'
import { RulesError } from '../rules/schema.js'
import type { TeamsSettings } from '../teams-settings.js'
import { readText, writeFileAtomic } from '../util/fs.js'
import { parseDuration, type JsonObject, type JsonValue } from '../util/misc.js'

export interface HostConfigEditorPort {
  read(): {
    readonly editable: boolean
    readonly reason?: string
    readonly documentPath?: string
    readonly rawConfig: Record<string, unknown>
    readonly inherited: Record<string, unknown>
    readonly override: Record<string, unknown>
  }
  update(next: Record<string, unknown>): Promise<void>
}

const ERROR_CODES: Record<string, string> = {
  '请求过大': 'requestTooLarge', '当前实例不是主实例': 'notLeader', '需要 JSON 请求': 'jsonRequired',
  '请求格式无效': 'invalidRequest', '记录不存在': 'runNotFound', '接口不存在': 'endpointNotFound',
  '设置已在其他页面更改，请刷新后重试': 'settingsConflict', '请输入不超过 50000 字符的总结提示词': 'invalidPrompt',
  '工作目录必须是绝对路径': 'absoluteWorkspace', '工作目录不存在或不是文件夹': 'missingWorkspace',
  '回看时间必须是 0–60 分钟': 'invalidLookback', unauthorized: 'unauthorized',
  helperConnecting: 'helperConnecting', settingsOpenFailed: 'settingsOpenFailed',
  '请选择有效的任务模型': 'invalidModel', '归档目录必须是绝对路径或留空': 'invalidArchiveDirectory',
  'archiveGitPush must be a boolean': 'invalidArchiveGitPush',
  'Git publishing requires a meeting archive directory': 'archiveGitRequiresDirectory',
  '必须先查看并确认程序申请的访问范围': 'reviewRequired', '程序访问范围已变化，请刷新后重新查看': 'manifestChanged',
  '无法校验本机程序二进制身份，请重新安装程序后重试': 'binaryIdentityUnavailable',
  '没有安装程序 teams': 'teamsNotInstalled', programNotInstalled: 'programNotInstalled',
  invalidProgramId: 'invalidProgramId', invalidProgramConfig: 'invalidProgramConfig',
  meetingNotAttachable: 'meetingNotAttachable', stale_meeting: 'staleMeeting',
  meeting_not_detected: 'meetingNotDetected', program_unavailable: 'helperConnecting',
  invalidRules: 'invalidRules', rulesMissing: 'rulesMissing', rulesAlreadyExists: 'rulesAlreadyExists',
  ruleNotFound: 'ruleNotFound', rulesConflict: 'rulesConflict',
  configEditorUnavailable: 'configEditorUnavailable', configEntryUnavailable: 'configEntryUnavailable',
  invalidPluginConfig: 'invalidPluginConfig', configOverridden: 'configOverridden',
}

function errorResponse(message: string, extra?: Record<string, unknown>) {
  const code = ERROR_CODES[message]
    ?? (message.includes('overridden by a home patch or command-line overlay') ? 'configOverridden' : 'unknownError')
  return { error: message, code, ...extra }
}

const PREFIX = '/dsh-reflex/api'
const PROGRAM_ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/
const DURATION_RE = /^\s*\d+(?:\.\d+)?\s*(ms|s|m|h|d)?\s*$/
const FILES = { transcript: 'capture/record.md', raw: 'capture/raw.jsonl', live: 'capture/checkpoint.json', gaps: 'capture/gaps.json', summary: 'summary.md', prompt: 'summarize/prompt.md' } as const

async function boundedFile(root: string, name: string): Promise<string | null> {
  try {
    const base = await realpath(root)
    const target = await realpath(join(root, name))
    const path = relative(base, target)
    if (path.startsWith('..') || isAbsolute(path)) return null
    const file = await open(target, 'r')
    try {
      const buf = Buffer.alloc(200_000)
      const { bytesRead } = await file.read(buf, 0, buf.length, 0)
      return buf.subarray(0, bytesRead).toString('utf8')
    } finally { await file.close() }
  } catch { return null }
}

async function requestBody(req: IncomingMessage, maxBytes = 262_144): Promise<unknown> {
  let size = 0
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    const b = Buffer.from(chunk as Uint8Array)
    size += b.length
    if (size > maxBytes) throw new Error('请求过大')
    chunks.push(b)
  }
  const text = Buffer.concat(chunks).toString('utf8').trim()
  if (!text) return {}
  return JSON.parse(text) as unknown
}

function object(value: JsonValue | undefined): JsonObject | undefined {
  return value !== undefined && value !== null && typeof value === 'object' && !Array.isArray(value) ? value : undefined
}

function requireJsonContentType(req: IncomingMessage): boolean {
  return String(req.headers['content-type'] ?? '').toLowerCase().startsWith('application/json')
}

function assertProgramId(id: string): string {
  if (!PROGRAM_ID_RE.test(id)) throw new Error('invalidProgramId')
  return id
}

function buildProgramRecord(
  id: string,
  manifest: ProgramManifest | undefined,
  state: JsonObject | undefined,
  active: LeaderWork,
): JsonObject {
  const overrides = active.programs.overridesFor?.(id) ?? {}
  const saved = active.programs.get?.(id)?.config ?? {}
  const defaults = manifest?.config ?? {}
  const effective: JsonObject = { ...defaults, ...overrides, ...saved }
  return {
    id,
    installed: manifest !== undefined,
    enabled: state?.['enabled'] === true,
    needsConfirm: state?.['needsConfirm'] === true,
    binaryIdentityVerified: typeof manifest?.binaryDigest === 'string' && /^[0-9a-f]{64}$/.test(manifest.binaryDigest),
    required: state?.['required'] === true,
    state: state?.['state'] ?? null,
    status: state?.['status'] ?? null,
    lastError: state?.['lastError'] ?? null,
    version: manifest?.version ?? null,
    description: manifest?.description ?? null,
    apps: manifest?.apps ?? [],
    capabilities: manifest?.capabilities ?? [],
    emits: manifest?.emits ?? [],
    tasks: manifest?.tasks ?? [],
    actions: manifest?.actions.map(action => ({ id: action.id, description: action.description })) ?? [],
    fingerprint: manifest ? ProgramsState.fingerprint(manifest) : null,
    process: state?.['process'] ?? null,
    restarts: state?.['restarts'] ?? 0,
    loops: state?.['loops'] ?? [],
    configDefaults: defaults,
    configOverrides: overrides,
    configSaved: saved,
    configEffective: effective,
  }
}

async function programInfo(active: LeaderWork, id: string): Promise<JsonObject> {
  const installed = await active.installedPrograms()
  let snapshot = await active.status()
  const manifest: ProgramManifest | undefined = installed.find(program => program.id === id)
  const firstStates = Array.isArray(snapshot['programs']) ? snapshot['programs'] : []
  const firstState = firstStates.map(value => object(value)).find(value => value?.['id'] === id)
  const client = active.supervisor.client
  if (firstState?.['needsConfirm'] === true && firstState['state'] !== 'disabled' && client !== undefined && !client.isClosed) {
    await active.pushPrograms()
    snapshot = await active.status()
  }
  const setup = await active.setup.status()
  const programStates = Array.isArray(snapshot['programs']) ? snapshot['programs'] : []
  const state = programStates.map(value => object(value)).find(value => value?.['id'] === id)
  const helper = object(snapshot['helper'])
  const helperInfo = object(helper?.['helper'])
  return {
    program: buildProgramRecord(id, manifest, state, active),
    helper: {
      installed: setup.installed,
      connected: client !== undefined && !client.isClosed,
      axTrusted: helperInfo?.['axTrusted'] === true,
    },
    paused: snapshot['paused'] === true,
    pausedAll: snapshot['pausedAll'] === true,
  }
}

async function allProgramsInfo(active: LeaderWork): Promise<JsonObject> {
  const installed = await active.installedPrograms()
  let snapshot = await active.status()
  const firstStates = Array.isArray(snapshot['programs']) ? snapshot['programs'] : []
  const needsResync = firstStates.some(value => {
    const item = object(value)
    return item?.['needsConfirm'] === true && item['state'] !== 'disabled'
  })
  const client = active.supervisor.client
  if (needsResync && client !== undefined && !client.isClosed) {
    await active.pushPrograms()
    snapshot = await active.status()
  }
  const setup = await active.setup.status()
  const programStates = Array.isArray(snapshot['programs']) ? snapshot['programs'] : []
  const stateById = new Map<string, JsonObject>()
  for (const item of programStates) {
    const obj = object(item)
    if (typeof obj?.['id'] === 'string') stateById.set(obj['id'], obj)
  }
  const helper = object(snapshot['helper'])
  const helperInfo = object(helper?.['helper'])
  const programs = installed.map(manifest => buildProgramRecord(manifest.id, manifest, stateById.get(manifest.id), active))
  return {
    programs,
    helper: {
      installed: setup.installed,
      connected: client !== undefined && !client.isClosed,
      axTrusted: helperInfo?.['axTrusted'] === true,
    },
    paused: snapshot['paused'] === true,
    pausedAll: snapshot['pausedAll'] === true,
  }
}

async function rulesSnapshot(active: LeaderWork): Promise<JsonObject> {
  const status = active.rules.status
  const yaml = (await readText(status.file)) ?? ''
  const defaultTemplate = (await readText(join(active.packageRoot ?? process.cwd(), 'examples', 'rules', 'teams-meeting-summary.yaml'))) ?? ''
  return {
    status: status as unknown as JsonValue,
    yaml,
    rules: active.rules.rules.rules as unknown as JsonValue,
    defaultTemplate,
  }
}

function pluginConfigDefaults(core: ReflexCore) {
  const paths = core.o?.paths ?? reflexPaths()
  return {
    autoLaunchHelper: true,
    helperIdleExitSec: 600,
    rulesFile: paths.rulesFile,
    workspacePath: paths.dataDir,
    allowedFileRoots: [paths.dataDir],
    stopGraceSec: 60,
    defaultTaskTimeout: '12h',
    defaultRunTimeout: '5m',
    defaultDshTimeout: '30m',
    retentionDays: 30,
  }
}

function currentPluginConfigValues(core: ReflexCore, active: LeaderWork) {
  const settings = active.settings
  if (!settings) return pluginConfigDefaults(core)
  return {
    autoLaunchHelper: settings.autoLaunchHelper,
    helperIdleExitSec: settings.helperIdleExitSec,
    rulesFile: settings.rulesFile,
    workspacePath: settings.workspacePath,
    allowedFileRoots: [...settings.allowedFileRoots],
    stopGraceSec: Math.max(1, Math.round(settings.stopGraceMs / 1000)),
    defaultTaskTimeout: formatDurationOrMs(settings.defaultTaskTimeoutMs),
    defaultRunTimeout: formatDurationOrMs(settings.defaultRunTimeoutMs),
    defaultDshTimeout: formatDurationOrMs(settings.defaultDshTimeoutMs),
    retentionDays: settings.retentionDays,
  }
}

function formatDurationOrMs(ms: number): string {
  if (ms % 3_600_000 === 0 && ms >= 3_600_000) return `${ms / 3_600_000}h`
  if (ms % 60_000 === 0 && ms >= 60_000) return `${ms / 60_000}m`
  if (ms % 1000 === 0 && ms >= 1000) return `${ms / 1000}s`
  return `${ms}ms`
}

function validatePluginConfigInput(body: Record<string, unknown>, rawConfig: Record<string, unknown>): Record<string, unknown> {
  const next: Record<string, unknown> = {}
  if (typeof body['autoLaunchHelper'] !== 'boolean') throw new Error('invalidPluginConfig')
  next['autoLaunchHelper'] = body['autoLaunchHelper']

  const idle = body['helperIdleExitSec']
  if (typeof idle !== 'number' || !Number.isFinite(idle) || idle < 0) throw new Error('invalidPluginConfig')
  next['helperIdleExitSec'] = idle

  const stopGrace = body['stopGraceSec']
  if (typeof stopGrace !== 'number' || !Number.isFinite(stopGrace) || stopGrace < 1) throw new Error('invalidPluginConfig')
  next['stopGraceSec'] = stopGrace

  const retention = body['retentionDays']
  if (typeof retention !== 'number' || !Number.isFinite(retention) || retention < 1) throw new Error('invalidPluginConfig')
  next['retentionDays'] = retention

  for (const key of ['defaultTaskTimeout', 'defaultRunTimeout', 'defaultDshTimeout'] as const) {
    const val = body[key]
    if (typeof val !== 'string' || !DURATION_RE.test(val)) throw new Error('invalidPluginConfig')
    parseDuration(val)
    next[key] = val.trim()
  }

  for (const key of ['rulesFile', 'workspacePath'] as const) {
    const val = body[key]
    if (val !== undefined && typeof val !== 'string') throw new Error('invalidPluginConfig')
    const trimmed = typeof val === 'string' ? val.trim() : ''
    if (trimmed !== '') next[key] = trimmed
  }

  const roots = body['allowedFileRoots']
  if (roots !== undefined) {
    if (!Array.isArray(roots) || roots.some(item => typeof item !== 'string')) throw new Error('invalidPluginConfig')
    const cleaned = roots.map(item => item.trim()).filter(Boolean)
    if (cleaned.length > 0) next['allowedFileRoots'] = cleaned
  }

  if (body['programs'] !== undefined) {
    if (typeof body['programs'] !== 'object' || body['programs'] === null || Array.isArray(body['programs'])) throw new Error('invalidPluginConfig')
    next['programs'] = body['programs']
  } else if (rawConfig['programs'] && typeof rawConfig['programs'] === 'object' && Object.keys(rawConfig['programs'] as object).length > 0) {
    next['programs'] = rawConfig['programs']
  } else {
    next['programs'] = {}
  }

  return next
}

export interface PeerLike {
  readonly principal?: { readonly kind?: string }
}

export function makeReflexHandler(
  core: ReflexCore,
  reject: (req: IncomingMessage, peer?: PeerLike) => number | undefined,
  configEditor?: HostConfigEditorPort,
) {
  return async (req: IncomingMessage, res: ServerResponse, peer?: PeerLike): Promise<void> => {
    const send = (status: number, data: unknown): void => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(data)) }
    let rejection: number | undefined
    try {
      rejection = reject(req, peer)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      core.o.logger.warn(`reflex: web authorization failed: ${message}`)
      send(500, errorResponse(message))
      return
    }
    if (rejection !== undefined) { send(rejection, errorResponse('unauthorized')); return }
    try {
      const active = core.active
      if (!active) { send(503, errorResponse('当前实例不是主实例')); return }
      const reqUrl = new URL(req.url ?? '/', 'http://localhost')
      const path = reqUrl.pathname.slice(PREFIX.length)

      if (req.method === 'GET' && path === '/setup') {
        const helper = await active.supervisor.client?.request('helper.status', {}, 3000).catch(() => null)
        const helperInfo = helper && typeof helper === 'object' && !Array.isArray(helper) ? helper['helper'] ?? null : null
        send(200, { ...await active.setup.status(), helper: helperInfo }); return
      }
      if (req.method === 'POST' && path.startsWith('/setup/')) {
        if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
        await requestBody(req)
        if (path === '/setup/install') { active.setup.start(); send(202, await active.setup.status()); return }
        if (path === '/setup/dismiss') { await active.setup.dismiss(); send(200, { ok: true }); return }
        if (path === '/setup/access') {
          const client = active.supervisor.client
          if (!client) { active.supervisor.reset(); send(409, errorResponse('helperConnecting')); return }
          const access = await client.request('helper.requestAccess', { openSettings: false })
          // Explicit navigation must also work with already-authorized and older helpers.
          const opened = await capture('/usr/bin/open', ['x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility'], { timeoutMs: 10000 })
          if (opened.code !== 0) throw new Error('settingsOpenFailed')
          send(200, access); return
        }
      }

      if (req.method === 'GET' && path === '/status') {
        send(200, await core.status()); return
      }
      if (req.method === 'POST' && path === '/pause') {
        if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
        const body = await requestBody(req) as { all?: unknown }
        const message = await active.pause(body?.all === true)
        send(200, { ...await allProgramsInfo(active), message }); return
      }
      if (req.method === 'POST' && path === '/resume') {
        if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
        await requestBody(req)
        await active.resume()
        send(200, await programInfo(active, 'teams')); return
      }
      if (req.method === 'POST' && path === '/helper/restart') {
        if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
        await requestBody(req)
        const client = active.supervisor.client
        if (client !== undefined) await client.request('helper.shutdown', {}).catch(() => undefined)
        active.supervisor.reset()
        send(200, { ok: true }); return
      }

      if (req.method === 'GET' && path === '/programs') {
        send(200, await allProgramsInfo(active)); return
      }
      if (req.method === 'GET' && path === '/programs/teams') {
        send(200, await programInfo(active, 'teams')); return
      }
      if (req.method === 'POST' && path === '/programs/teams/attach') {
        if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
        const body = await requestBody(req) as { correlationId?: unknown }
        const info = await programInfo(active, 'teams')
        const program = object(info['program'])
        const current = object(program?.['status'])
        const correlationId = body?.correlationId
        if (info['pausedAll'] === true || program?.['enabled'] !== true || current?.['meeting'] !== 'suppressed'
          || current?.['attachSupported'] !== true || typeof current?.['attachCorrelationId'] !== 'string'
          || typeof correlationId !== 'string' || correlationId !== current['attachCorrelationId']) throw new Error('meetingNotAttachable')
        const client = active.supervisor.client
        if (!client || client.isClosed) throw new Error('helperConnecting')
        const result = object(await client.request('programs.command', {
          id: 'teams', command: { requestId: randomUUID(), correlationId, action: 'attach', issuedAt: new Date().toISOString() },
        }, 20_000))
        if (typeof result?.['error'] === 'string') throw new Error(result['error'])
        send(200, { ...await programInfo(active, 'teams'), message: '已重新挂接 Teams 会议。' }); return
      }

      const programMatch = /^\/programs\/([^/]+)(?:\/(enable|disable|restart|config(?:\/reset)?))?$/.exec(path)
      if (programMatch) {
        const id = assertProgramId(decodeURIComponent(programMatch[1]!))
        const action = programMatch[2]
        if (req.method === 'GET' && !action) {
          const info = await programInfo(active, id)
          if ((info['program'] as JsonObject)['installed'] !== true) { send(404, errorResponse('programNotInstalled')); return }
          send(200, info); return
        }
        if (req.method === 'POST' && action === 'enable') {
          if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
          const body = await requestBody(req) as { reviewed?: unknown; fingerprint?: unknown }
          const manifest = (await active.installedPrograms()).find(program => program.id === id)
          if (!manifest) throw new Error(id === 'teams' ? '没有安装程序 teams' : 'programNotInstalled')
          const result = await active.programs.confirmEnable(manifest, body?.reviewed === true,
            typeof body?.fingerprint === 'string' ? body.fingerprint : '')
          await active.pushPrograms()
          send(200, { ...await programInfo(active, id), message: result.text }); return
        }
        if (req.method === 'POST' && action === 'disable') {
          if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
          await requestBody(req)
          await active.programs.disable(id)
          await active.pushPrograms()
          send(200, await programInfo(active, id)); return
        }
        if (req.method === 'POST' && action === 'restart') {
          if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
          await requestBody(req)
          const client = active.supervisor.client
          if (!client || client.isClosed) throw new Error('helperConnecting')
          await client.request('programs.restart', { id })
          send(200, await programInfo(active, id)); return
        }
        if (req.method === 'PUT' && action === 'config') {
          if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
          const body = await requestBody(req) as { config?: unknown }
          const manifest = (await active.installedPrograms()).find(program => program.id === id)
          if (!manifest) throw new Error(id === 'teams' ? '没有安装程序 teams' : 'programNotInstalled')
          if (!body || typeof body.config !== 'object' || body.config === null || Array.isArray(body.config)) throw new Error('invalidProgramConfig')
          await active.programs.setConfig(id, manifest, body.config as JsonObject)
          await active.pushPrograms()
          send(200, await programInfo(active, id)); return
        }
        if (req.method === 'POST' && action === 'config/reset') {
          if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
          await requestBody(req)
          const manifest = (await active.installedPrograms()).find(program => program.id === id)
          if (!manifest) throw new Error(id === 'teams' ? '没有安装程序 teams' : 'programNotInstalled')
          await active.programs.resetConfig(id)
          await active.pushPrograms()
          send(200, await programInfo(active, id)); return
        }
      }

      if (req.method === 'POST' && path === '/locale') {
        if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
        const body = await requestBody(req) as { locale?: unknown }
        if (typeof body?.locale !== 'string' || !/^[a-zA-Z0-9-]{1,35}$/.test(body.locale)) throw new Error('请求格式无效')
        active.menuLocale = body.locale
        await active.updateMenu()
        send(200, { ok: true }); return
      }

      if (req.method === 'GET' && path === '/plugin-config') {
        const editorState = configEditor?.read() ?? {
          editable: false,
          reason: 'configEditorUnavailable',
          rawConfig: {},
          inherited: {},
          override: {},
        }
        send(200, {
          ...editorState,
          values: currentPluginConfigValues(core, active),
          defaults: pluginConfigDefaults(core),
        }); return
      }
      if (req.method === 'PUT' && path === '/plugin-config') {
        if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
        const body = await requestBody(req) as Record<string, unknown>
        if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('请求格式无效')
        if (!configEditor) { send(409, errorResponse('configEditorUnavailable')); return }
        const state = configEditor.read()
        if (!state.editable) { send(409, errorResponse(state.reason ?? 'configEditorUnavailable')); return }
        const next = validatePluginConfigInput(body, state.rawConfig)
        await configEditor.update(next)
        const nextActive = core.active ?? active
        const afterState = configEditor.read()
        send(200, {
          ...afterState,
          values: currentPluginConfigValues(core, nextActive),
          defaults: pluginConfigDefaults(core),
        }); return
      }

      if (req.method === 'GET' && path === '/rules') {
        send(200, await rulesSnapshot(active)); return
      }
      if (req.method === 'POST' && path === '/rules/validate') {
        if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
        const body = await requestBody(req) as { yaml?: unknown }
        if (typeof body?.yaml !== 'string') throw new Error('请求格式无效')
        try {
          const doc = parseRules(body.yaml)
          send(200, { valid: true, ruleCount: doc.rules.length })
        } catch (error) {
          const errors = error instanceof RulesError ? [...error.errors] : [error instanceof Error ? error.message : String(error)]
          send(200, { valid: false, errors })
        }
        return
      }
      if (req.method === 'PUT' && path === '/rules') {
        if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
        const body = await requestBody(req) as { yaml?: unknown }
        if (typeof body?.yaml !== 'string') throw new Error('请求格式无效')
        try {
          parseRules(body.yaml)
        } catch (error) {
          const errors = error instanceof RulesError ? [...error.errors] : [error instanceof Error ? error.message : String(error)]
          send(400, errorResponse('invalidRules', { errors })); return
        }
        await mkdir(dirname(active.rules.file), { recursive: true, mode: 0o700 })
        await writeFileAtomic(active.rules.file, body.yaml.endsWith('\n') ? body.yaml : `${body.yaml}\n`, 0o600)
        await active.rules.load()
        await active.pushPrograms()
        send(200, await rulesSnapshot(active)); return
      }
      if (req.method === 'POST' && path === '/rules/toggle') {
        if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
        const body = await requestBody(req) as { ruleId?: unknown; enabled?: unknown }
        if (typeof body?.ruleId !== 'string' || typeof body?.enabled !== 'boolean') throw new Error('请求格式无效')
        const raw = await readText(active.rules.file)
        if (raw === undefined) throw new Error('rulesMissing')
        const doc = parseDocument(raw, { prettyErrors: true, uniqueKeys: true })
        const rulesNode = doc.get('rules', true) as { items?: Array<{ get?: (k: string) => unknown; set?: (k: string, v: unknown) => void }> } | undefined
        if (!rulesNode || !Array.isArray(rulesNode.items)) throw new Error('invalidRules')
        const target = rulesNode.items.find(item => item.get?.('id') === body.ruleId)
        if (!target || typeof target.set !== 'function') throw new Error('ruleNotFound')
        target.set('enabled', body.enabled)
        const nextYaml = doc.toString()
        parseRules(nextYaml)
        await writeFileAtomic(active.rules.file, nextYaml, 0o600)
        await active.rules.load()
        await active.pushPrograms()
        send(200, await rulesSnapshot(active)); return
      }
      if (req.method === 'POST' && path === '/rules/reload') {
        if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
        await requestBody(req)
        await active.rules.load()
        await active.pushPrograms()
        send(200, await rulesSnapshot(active)); return
      }
      if (req.method === 'POST' && path === '/rules/init-default') {
        if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
        await requestBody(req)
        await mkdir(dirname(active.rules.file), { recursive: true, mode: 0o700 })
        const src = join(active.packageRoot ?? process.cwd(), 'examples', 'rules', 'teams-meeting-summary.yaml')
        try {
          await copyFile(src, active.rules.file, constants.COPYFILE_EXCL)
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code === 'EEXIST') throw new Error('rulesAlreadyExists')
          throw error
        }
        await active.rules.load()
        await active.pushPrograms()
        send(200, await rulesSnapshot(active)); return
      }

      if (req.method === 'GET' && path === '/settings') { send(200, await active.teamsSettings.snapshot()); return }
      if (req.method === 'GET' && path === '/models') { send(200, await core.o.bridge.modelCatalog?.() ?? { current: null, models: [], unavailableProviders: [] }); return }
      if (req.method === 'GET' && path === '/models/reasoning') {
        const provider = reqUrl.searchParams.get('provider') ?? ''
        const model = reqUrl.searchParams.get('model') ?? ''
        const reasoning = provider && model && core.o.bridge.modelReasoning
          ? await core.o.bridge.modelReasoning(provider, model)
          : null
        send(200, { reasoning }); return
      }
      if (req.method === 'PUT' && path === '/settings') {
        if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
        const body = await requestBody(req) as { settings: TeamsSettings; revision: string }
        if (!body || typeof body.revision !== 'string' || !body.settings) throw new Error('请求格式无效')
        send(200, await active.teamsSettings.saveChecked(body.settings, body.revision)); return
      }
      if (req.method === 'GET' && path === '/runs') {
        const items = active.store.list(200).filter(r => r.eventType === 'teams.meeting.started')
        const runs = await Promise.all(items.map(async item => {
          const run = await active.store.get(item.runId)
          return { ...item, title: run?.event.payload?.['title'] ?? null, captureStatus: run?.steps['capture']?.status ?? null }
        }))
        send(200, { runs }); return
      }
      if (req.method === 'GET' && path === '/all-runs') {
        const items = active.store.list(200)
        const runs = await Promise.all(items.map(async item => {
          const run = await active.store.get(item.runId)
          return { ...item, title: run?.event.payload?.['title'] ?? null }
        }))
        send(200, { runs }); return
      }
      const match = /^\/runs\/([0-9A-HJKMNP-TV-Z]{26})$/.exec(path)
      if (req.method === 'GET' && match) {
        const id = match[1]!
        const run = await active.store.get(id)
        if (!run || run.event.eventType !== 'teams.meeting.started') { send(404, errorResponse('记录不存在')); return }
        const contents = Object.fromEntries(await Promise.all(Object.entries(FILES).map(async ([key, name]) => [key, await boundedFile(active.store.runDir(id), name)])))
        send(200, { run, contents }); return
      }
      const allRunMatch = /^\/all-runs\/([0-9A-HJKMNP-TV-Z]{26})$/.exec(path)
      if (req.method === 'GET' && allRunMatch) {
        const id = allRunMatch[1]!
        const run = await active.store.get(id)
        if (!run) { send(404, errorResponse('记录不存在')); return }
        const contents = Object.fromEntries(await Promise.all(Object.entries(FILES).map(async ([key, name]) => [key, await boundedFile(active.store.runDir(id), name)])))
        send(200, { run, contents }); return
      }
      const cancelMatch = /^\/runs\/([0-9A-HJKMNP-TV-Z]{26})\/cancel$/.exec(path)
      if (req.method === 'POST' && cancelMatch) {
        if (!requireJsonContentType(req)) { send(415, errorResponse('需要 JSON 请求')); return }
        await requestBody(req)
        const id = cancelMatch[1]!
        const cancelled = await active.engine.cancelRun(id, 'cancelled from the plugin UI')
        send(200, { cancelled }); return
      }
      send(404, errorResponse('接口不存在'))
    } catch (error) {
      if (error instanceof RulesError) {
        send(400, errorResponse('invalidRules', { errors: [...error.errors] })); return
      }
      const message = error instanceof Error ? error.message : String(error)
      if (!ERROR_CODES[message]) core.o.logger.warn(`reflex: web request failed: ${message}`)
      send(400, errorResponse(message))
    }
  }
}

export { PREFIX as REFLEX_API_PREFIX }
