/**
 * dsh-reflex: macOS UI events → rules → programs / external commands / DSH sessions.
 * The plugin is the rules + dispatch side; Accessibility lives in the separate helper app.
 * @module dsh-reflex
 */

import { readFileSync } from 'node:fs'
import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import type {} from '@deepseek-ai/dsh-agent'
import type {} from '@deepseek-ai/dsh-commands'
import { runReflexCommand } from './control/command.js'
import { PACKAGE_ROOT, ReflexCore, type CoreSettings } from './core.js'
import { HostDshBridge } from './dispatch/dsh-bridge.js'
import { reflexPaths } from './paths.js'
import { errorMessage, expandHome } from './util/fs.js'
import { parseDuration, type JsonObject, type Logger } from './util/misc.js'
import { makeReflexHandler, REFLEX_API_PREFIX, type HostConfigEditorPort } from './control/web.js'
import type { IncomingMessage, ServerResponse } from 'node:http'

export { ReflexCore, LeaderWork } from './core.js'
export { Engine, resolveNext, conditionsMatch } from './dispatch/engine.js'
export { parseRules, RuleStore, validateRulesFile } from './rules/loader.js'
export { validateRules, RulesError } from './rules/schema.js'
export type * from './helper/protocol.js'

export const name = 'dsh-reflex'

export const inject = [
  'commands',
  'agents',
  'sessions',
  'sessionController',
  'agentPresets',
  'permissionPresets',
  'workspaceRegistry',
  'sessionTitle',
  'agentDefaultModel',
  'llm',
]

export interface Config {
  readonly autoLaunchHelper?: boolean
  readonly helperIdleExitSec?: number
  readonly rulesFile?: string
  readonly workspacePath?: string
  readonly allowedFileRoots?: string[]
  readonly stopGraceSec?: number
  readonly defaultTaskTimeout?: string
  readonly defaultRunTimeout?: string
  readonly defaultDshTimeout?: string
  readonly retentionDays?: number
  readonly programs?: Record<string, JsonObject>
}

const DURATION_PATTERN = /^\s*\d+(?:\.\d+)?\s*(ms|s|m|h|d)?\s*$/

export const Config: z<Config> = z.object({
  autoLaunchHelper: z.boolean().default(true).description('Launch DSH Reflex Helper.app when it is not running.'),
  helperIdleExitSec: z.number().min(0).default(600).description('Helper exits after this many idle seconds (0 disables idle exit).'),
  rulesFile: z.string().description('Rules file. Default: $DSH_HOME/reflex/rules.yaml'),
  workspacePath: z.string().description('Workspace for reflex DSH sessions. Default: $DSH_HOME/reflex/data'),
  allowedFileRoots: z.array(z.string()).description('Directories whose files may be referenced in dsh steps. Default: the reflex data dir.'),
  stopGraceSec: z.number().min(1).default(60).description('Grace period for a task to finish after a stop signal.'),
  defaultTaskTimeout: z.string().pattern(DURATION_PATTERN).default('12h').description('Default timeout for program task steps (e.g. 12h, 30m).'),
  defaultRunTimeout: z.string().pattern(DURATION_PATTERN).default('5m').description('Default timeout for external run steps (e.g. 5m, 30s).'),
  defaultDshTimeout: z.string().pattern(DURATION_PATTERN).default('30m').description('Default timeout for DSH session steps (e.g. 30m, 1h).'),
  retentionDays: z.number().min(1).default(30).description('Keep finished runs and event logs this many days.'),
  programs: z.dict(z.dict(z.any())).default({}).description('Per-program config overrides, e.g. { teams: { leaveGraceSec: 180 } }.'),
}) as unknown as z<Config>

export function resolveConfigDefaults(dshHome: string): Required<Config> {
  const paths = reflexPaths(dshHome)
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
    programs: {},
  }
}

function readVersion(): string {
  try {
    return (JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version?: string }).version ?? '0.0.0'
  } catch {
    return '0.0.0'
  }
}

export function resolveSettings(config: Config, dshHome: string): CoreSettings {
  const paths = reflexPaths(dshHome)
  const rulesFile = config.rulesFile?.trim()
  const workspacePath = config.workspacePath?.trim()
  const allowedRoots = config.allowedFileRoots?.map((item) => item.trim()).filter(Boolean)
  return {
    autoLaunchHelper: config.autoLaunchHelper ?? true,
    helperIdleExitSec: config.helperIdleExitSec ?? 600,
    rulesFile: rulesFile ? expandHome(rulesFile) : paths.rulesFile,
    workspacePath: workspacePath ? expandHome(workspacePath) : paths.dataDir,
    allowedFileRoots: (allowedRoots?.length ? allowedRoots : [paths.dataDir]).map(expandHome),
    stopGraceMs: (config.stopGraceSec ?? 60) * 1000,
    defaultTaskTimeoutMs: parseDuration(config.defaultTaskTimeout ?? '12h'),
    defaultRunTimeoutMs: parseDuration(config.defaultRunTimeout ?? '5m'),
    defaultDshTimeoutMs: parseDuration(config.defaultDshTimeout ?? '30m'),
    retentionDays: config.retentionDays ?? 30,
    programConfig: config.programs ?? {},
  }
}

interface RawConfigEditorEntry {
  readonly options?: { readonly id?: string }
  readonly fiber?: unknown
}

interface RawConfigEditor {
  readonly documentPath?: string
  configuration(): Array<{ entry: RawConfigEditorEntry; inherited: Record<string, unknown>; override: Record<string, unknown> }>
  edit(entry: RawConfigEditorEntry, change: (current: Record<string, unknown>, inherited: Record<string, unknown>) => Record<string, unknown>): Promise<void>
}

function makeConfigEditorPort(ctx: Context, rawConfig: Config): HostConfigEditorPort {
  const resolveEntry = () => {
    const editor = ctx.get('configEditor' as never) as RawConfigEditor | undefined
    const fiber = (ctx as { fiber?: { entry?: RawConfigEditorEntry } }).fiber
    const ownEntry = fiber?.entry
    if (!editor) return { editor: undefined, record: undefined, reason: 'configEditorUnavailable' as const }
    if (!ownEntry) return { editor, record: undefined, reason: 'configEntryUnavailable' as const }
    const record = editor.configuration().find((item) => item.entry === ownEntry || (ownEntry.options?.id && item.entry.options?.id === ownEntry.options.id))
    if (!record) return { editor, record: undefined, reason: 'configEntryUnavailable' as const }
    return { editor, record, reason: undefined }
  }
  return {
    read: () => {
      const { editor, record, reason } = resolveEntry()
      return {
        editable: reason === undefined,
        ...(reason ? { reason } : {}),
        ...(editor?.documentPath ? { documentPath: editor.documentPath } : {}),
        rawConfig: { ...(rawConfig as Record<string, unknown>) },
        inherited: record?.inherited ?? {},
        override: record?.override ?? {},
      }
    },
    update: async (next: Record<string, unknown>) => {
      const { editor, record, reason } = resolveEntry()
      if (!editor || !record) throw new Error(reason ?? 'configEditorUnavailable')
      await editor.edit(record.entry, () => next)
    },
  }
}

export function apply(ctx: Context, config: Config): void {
  if (process.platform !== 'darwin') {
    ctx.logger.warn('dsh-reflex: macOS only; the plugin stays idle on this platform')
    return
  }
  const paths = reflexPaths()
  const logger: Logger = {
    debug: (m) => ctx.logger.debug(m),
    info: (m) => ctx.logger.info(m),
    warn: (m) => ctx.logger.warn(m),
    error: (m) => ctx.logger.error(m),
  }
  const profile = (ctx.get('profileContext') as { name?: string } | undefined)?.name
  const core = new ReflexCore({
    paths, logger, bridge: new HostDshBridge(ctx, logger), hostName: profile ?? 'dsh', version: readVersion(),
    settings: resolveSettings(config, paths.dshHome), packageRoot: PACKAGE_ROOT,
  })
  ctx.effect(() => {
    try {
      core.start()
    } catch (error) {
      logger.error(`dsh-reflex: start failed: ${errorMessage(error)}`)
    }
    return async () => {
      await core.stop().catch((error: unknown) => logger.warn(`dsh-reflex: stop failed: ${errorMessage(error)}`))
    }
  }, 'dsh-reflex.core')
  const configEditor = makeConfigEditorPort(ctx, config)
  ctx.inject(['webServer', 'connection'], webCtx => {
    const web = webCtx.get('webServer') as {
      register(route: {
        kind: 'prefix'
        path: string
        auth: 'required'
        handler: (req: IncomingMessage, res: ServerResponse, peer?: { readonly principal?: { readonly kind?: string } }) => Promise<void>
      }): () => void
    }
    webCtx.effect(() => web.register({
      kind: 'prefix',
      path: REFLEX_API_PREFIX,
      auth: 'required',
      handler: makeReflexHandler(
        core,
        (_req, peer) => (peer === undefined ? 401 : peer.principal?.kind === 'owner' ? undefined : 403),
        configEditor,
      ),
    }), 'dsh-reflex.web')
  })
  ctx.effect(() => ctx.commands.register({
    name: 'reflex',
    description: 'dsh-reflex: status, pause/resume, rules, runs, programs (no model involved)',
    input: { hint: 'status | pause [--all] | resume | rules | runs | program … | help' },
    recordInput: true,
    handler: async (invocation) => {
      const r = await runReflexCommand(core, invocation.rawInput)
      return r.kind === 'success' ? { kind: 'success', text: r.text } : { kind: 'error', text: r.text }
    },
  }), 'dsh-reflex.command')

}
