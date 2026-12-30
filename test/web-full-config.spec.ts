import { readFile, rm, writeFile } from 'node:fs/promises'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LeaderWork, type CoreSettings, type ReflexCore } from '../src/core.js'
import { makeReflexHandler, type HostConfigEditorPort } from '../src/control/web.js'
import type { ProgramManifest } from '../src/helper/protocol.js'
import { Config as PluginConfigSchema, apply as applyPlugin, resolveSettings } from '../src/index.js'
import { reflexPaths } from '../src/paths.js'
import { silentLogger } from '../src/util/misc.js'
import { FakeBridge, tempDir } from './helpers.js'

const roots: string[] = []
afterEach(async () => {
  await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true })))
})

const browserManifest: ProgramManifest = {
  id: 'browser',
  version: '0.1.0',
  description: 'Browser monitor',
  apps: ['com.google.Chrome'],
  capabilities: ['read'],
  actions: [],
  emits: ['browser.tab.focused'],
  tasks: [],
  binarySize: 1024,
  binaryDigest: 'b'.repeat(64),
  config: { scanSec: 2, minStableSec: 1.0, titleSuffixes: [' - Google Chrome'] },
  protocolVersion: 1,
  stallTimeoutSec: 120,
  lingerSec: 180,
}

async function makeFixture(options?: { configEditor?: HostConfigEditorPort }) {
  const home = await tempDir('reflex-web-cfg-')
  roots.push(home)
  const paths = reflexPaths(home)
  const settings: CoreSettings = {
    ...resolveSettings({ programs: { browser: { scanSec: 4 } } }, home),
    autoLaunchHelper: false,
  }
  const work = new LeaderWork({
    paths,
    settings,
    logger: silentLogger,
    bridge: new FakeBridge(),
    hostName: 'test',
    version: '0.1.8',
    packageRoot: process.cwd(),
  })
  await work.programs.load()
  await work.rules.load()
  const commandRequest = vi.fn(async () => ({}))
  work.installed = [browserManifest]
  vi.spyOn(work, 'installedPrograms').mockResolvedValue([browserManifest])
  Object.defineProperty(work.supervisor, 'client', {
    value: { isClosed: false, request: commandRequest },
    configurable: true,
  })
  const pushSpy = vi.spyOn(work, 'pushPrograms').mockResolvedValue(undefined)
  const core = {
    active: work,
    o: { paths, logger: silentLogger, bridge: new FakeBridge(), hostName: 'test', version: '0.1.8', settings, packageRoot: process.cwd() },
    status: () => work.status(),
  } as unknown as ReflexCore
  return { home, paths, work, core, pushSpy, commandRequest, configEditor: options?.configEditor }
}

async function req(core: ReflexCore, method: string, path: string, body?: unknown, configEditor?: HostConfigEditorPort) {
  const r = Object.assign(Readable.from(body === undefined ? [] : [JSON.stringify(body)]), {
    url: `/dsh-reflex/api${path}`,
    method,
    headers: body === undefined ? {} : { 'content-type': 'application/json' },
  }) as IncomingMessage
  let code = 0, text = ''
  const res = {
    writeHead: (status: number) => { code = status },
    end: (value: string) => { text = value ?? '' },
  } as unknown as ServerResponse
  await makeReflexHandler(core, () => undefined, configEditor)(r, res)
  return { code, body: text ? JSON.parse(text) as Record<string, any> : null }
}

describe('DSH Reflex standardization & full UI configuration APIs', () => {
  it('validates Host Config durations loudly in Schemastery schema', () => {
    expect(() => PluginConfigSchema({ defaultTaskTimeout: 'not-a-duration' })).toThrow()
    expect(() => PluginConfigSchema({ retentionDays: 0 })).toThrow()
    expect(PluginConfigSchema({ defaultTaskTimeout: '12h', retentionDays: 14 })).toMatchObject({
      defaultTaskTimeout: '12h',
      retentionDays: 14,
      autoLaunchHelper: true,
    })
  })

  it('reads and edits Host plugin config via ConfigEditor port and reports read-only when absent', async () => {
    const f1 = await makeFixture()
    const readonlyRes = await req(f1.core, 'GET', '/plugin-config')
    expect(readonlyRes.code).toBe(200)
    expect(readonlyRes.body?.editable).toBe(false)
    expect(readonlyRes.body?.reason).toBe('configEditorUnavailable')
    const deniedWrite = await req(f1.core, 'PUT', '/plugin-config', {
      autoLaunchHelper: false, helperIdleExitSec: 0, stopGraceSec: 30, retentionDays: 14,
      defaultTaskTimeout: '8h', defaultRunTimeout: '2m', defaultDshTimeout: '15m',
    })
    expect(deniedWrite.code).toBe(409)
    expect(deniedWrite.body?.code).toBe('configEditorUnavailable')

    let saved: Record<string, unknown> = {}
    const editor: HostConfigEditorPort = {
      read: () => ({ editable: true, documentPath: '/tmp/cordis.patch.yml', rawConfig: saved, inherited: {}, override: saved }),
      update: async (next) => { saved = next },
    }
    const f2 = await makeFixture({ configEditor: editor })
    const invalidRes = await req(f2.core, 'PUT', '/plugin-config', {
      autoLaunchHelper: false, helperIdleExitSec: 600, stopGraceSec: 60, retentionDays: 30,
      defaultTaskTimeout: 'bad', defaultRunTimeout: '5m', defaultDshTimeout: '30m',
    }, editor)
    expect(invalidRes.code).toBe(400)
    expect(invalidRes.body?.code).toBe('invalidPluginConfig')

    const validRes = await req(f2.core, 'PUT', '/plugin-config', {
      autoLaunchHelper: false, helperIdleExitSec: 300, stopGraceSec: 45, retentionDays: 7,
      rulesFile: '/tmp/custom-rules.yaml', workspacePath: '/tmp/custom-ws', allowedFileRoots: ['/tmp/custom-ws'],
      defaultTaskTimeout: '8h', defaultRunTimeout: '2m', defaultDshTimeout: '15m',
    }, editor)
    expect(validRes.code).toBe(200)
    expect(saved).toMatchObject({
      autoLaunchHelper: false, helperIdleExitSec: 300, stopGraceSec: 45, retentionDays: 7,
      rulesFile: '/tmp/custom-rules.yaml', workspacePath: '/tmp/custom-ws', allowedFileRoots: ['/tmp/custom-ws'],
      defaultTaskTimeout: '8h', defaultRunTimeout: '2m', defaultDshTimeout: '15m',
    })
  })

  it('lists, configures, resets, and restarts arbitrary installed programs', async () => {
    const { core, pushSpy, commandRequest } = await makeFixture()
    const list = await req(core, 'GET', '/programs')
    expect(list.code).toBe(200)
    expect(list.body?.programs).toHaveLength(1)
    expect(list.body?.programs[0]).toMatchObject({
      id: 'browser',
      configDefaults: { scanSec: 2, minStableSec: 1, titleSuffixes: [' - Google Chrome'] },
      configOverrides: { scanSec: 4 },
      configEffective: { scanSec: 4, minStableSec: 1, titleSuffixes: [' - Google Chrome'] },
    })

    const badCfg = await req(core, 'PUT', '/programs/browser/config', { config: { scanSec: 'fast' } })
    expect(badCfg.code).toBe(400)
    expect(badCfg.body?.code).toBe('invalidProgramConfig')

    const okCfg = await req(core, 'PUT', '/programs/browser/config', { config: { scanSec: 5, minStableSec: 2.5, titleSuffixes: [' — Safari'] } })
    expect(okCfg.code).toBe(200)
    expect(pushSpy).toHaveBeenCalled()
    expect(okCfg.body?.program.configEffective).toEqual({ scanSec: 5, minStableSec: 2.5, titleSuffixes: [' — Safari'] })

    const restart = await req(core, 'POST', '/programs/browser/restart', {})
    expect(restart.code).toBe(200)
    expect(commandRequest).toHaveBeenCalledWith('programs.restart', { id: 'browser' })

    const reset = await req(core, 'POST', '/programs/browser/config/reset', {})
    expect(reset.code).toBe(200)
    expect(reset.body?.program.configEffective).toEqual({ scanSec: 4, minStableSec: 1, titleSuffixes: [' - Google Chrome'] })
  })

  it('initializes, validates, toggles while preserving comments, and saves rules.yaml', async () => {
    const { core, paths } = await makeFixture()
    const init = await req(core, 'POST', '/rules/init-default', {})
    expect(init.code).toBe(200)
    expect(init.body?.status.state).toBe('ok')
    expect(init.body?.rules).toHaveLength(2)

    const dupInit = await req(core, 'POST', '/rules/init-default', {})
    expect(dupInit.code).toBe(400)
    expect(dupInit.body?.code).toBe('rulesAlreadyExists')

    const badYaml = await req(core, 'PUT', '/rules', { yaml: 'version: 2\nrules: []\n' })
    expect(badYaml.code).toBe(400)
    expect(badYaml.body?.code).toBe('invalidRules')
    expect(Array.isArray(badYaml.body?.errors)).toBe(true)

    const commented = [
      '# keep this comment',
      'version: 1',
      'rules:',
      '  - id: browser-log',
      '    enabled: true',
      '    on: browser.tab.focused',
      '    steps:',
      '      - id: log',
      '        run: { builtin: notify }',
      '        input: { title: "Tab", message: "${event.payload.title}" }',
      '',
    ].join('\n')
    const saved = await req(core, 'PUT', '/rules', { yaml: commented })
    expect(saved.code).toBe(200)
    expect(saved.body?.rules[0].id).toBe('browser-log')

    const toggled = await req(core, 'POST', '/rules/toggle', { ruleId: 'browser-log', enabled: false })
    expect(toggled.code).toBe(200)
    expect(toggled.body?.rules[0].enabled).toBe(false)
    const disk = await readFile(paths.rulesFile, 'utf8')
    expect(disk).toContain('# keep this comment')
    expect(disk).toContain('enabled: false')
  })

  it('supports global pause/resume, helper restart, and all-runs inspection', async () => {
    const { core, work, commandRequest } = await makeFixture()
    const paused = await req(core, 'POST', '/pause', { all: true })
    expect(paused.code).toBe(200)
    expect(work.paused).toBe(true)
    expect(work.pausedAll).toBe(true)

    const statusRes = await req(core, 'GET', '/status')
    expect(statusRes.code).toBe(200)
    expect(statusRes.body?.pausedAll).toBe(true)

    const allRuns = await req(core, 'GET', '/all-runs')
    expect(allRuns.code).toBe(200)
    expect(allRuns.body?.runs).toEqual([])

    const restarted = await req(core, 'POST', '/helper/restart', {})
    expect(restarted.code).toBe(200)
    expect(commandRequest).toHaveBeenCalledWith('helper.shutdown', {})
  })

  it('registers /dsh-reflex/api with auth: required and owner peer checks without connection.requestRejection', async () => {
    const routes: Array<{ kind: string; path: string; auth?: string; handler: (req: IncomingMessage, res: ServerResponse, peer?: { principal?: { kind?: string } }) => Promise<void> }> = []
    const webCtx = {
      get: (name: string) => {
        if (name === 'webServer') return { register: (route: any) => { routes.push(route); return () => {} } }
        if (name === 'connection') return {}
        return undefined
      },
      effect: (fn: () => unknown) => fn(),
    }
    const ctx = {
      logger: silentLogger,
      get: () => undefined,
      effect: () => () => {},
      inject: (deps: string[], fn: (c: typeof webCtx) => void) => {
        if (deps.includes('webServer') && deps.includes('connection')) fn(webCtx)
      },
      commands: { register: () => () => {} },
    }
    applyPlugin(ctx as any, { autoLaunchHelper: false })
    expect(routes).toHaveLength(1)
    expect(routes[0]).toMatchObject({ kind: 'prefix', path: '/dsh-reflex/api', auth: 'required' })

    const callRoute = async (peer?: { principal?: { kind?: string } }) => {
      const r = Object.assign(Readable.from([]), { url: '/dsh-reflex/api/rules', method: 'GET', headers: {} }) as IncomingMessage
      let code = 0, text = ''
      const res = {
        writeHead: (status: number) => { code = status },
        end: (value: string) => { text = value ?? '' },
      } as unknown as ServerResponse
      await routes[0]!.handler(r, res, peer)
      return { code, body: text ? JSON.parse(text) as Record<string, any> : null }
    }

    const noPeer = await callRoute(undefined)
    expect(noPeer).toEqual({ code: 401, body: { error: 'unauthorized', code: 'unauthorized' } })
    const nonOwner = await callRoute({ principal: { kind: 'guest' } })
    expect(nonOwner).toEqual({ code: 403, body: { error: 'unauthorized', code: 'unauthorized' } })
    const owner = await callRoute({ principal: { kind: 'owner' } })
    expect(owner.code).toBe(503)
    expect(owner.body?.code).toBe('notLeader')
  })

  it('returns JSON 500 instead of rejecting if the auth callback throws', async () => {
    const { core } = await makeFixture()
    const r = Object.assign(Readable.from([]), { url: '/dsh-reflex/api/rules', method: 'GET', headers: {} }) as IncomingMessage
    let code = 0, text = ''
    const res = {
      writeHead: (status: number) => { code = status },
      end: (value: string) => { text = value ?? '' },
    } as unknown as ServerResponse
    await makeReflexHandler(core, () => { throw new Error('boom') })(r, res)
    expect(code).toBe(500)
    expect(JSON.parse(text)).toMatchObject({ error: 'boom', code: 'unknownError' })
  })
})
