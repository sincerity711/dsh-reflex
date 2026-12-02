import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile, rm, rmdir, stat, writeFile } from 'node:fs/promises'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { tmpdir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { Readable } from 'node:stream'
import { afterEach, expect, it, vi } from 'vitest'
import { ReflexCore } from '../src/core.js'
import { makeReflexHandler } from '../src/control/web.js'
import { resolveSettings } from '../src/index.js'
import { reflexPaths } from '../src/paths.js'
import { FakeBridge, tempDir, waitFor } from './helpers.js'

const fixtures: { root: string; core: ReflexCore }[] = []

afterEach(async () => {
  const used = fixtures.splice(0)
  for (const { core } of used) await core.stop()
  for (const root of new Set(used.map(f => f.root))) {
    assert.equal(dirname(root), tmpdir())
    assert.match(basename(root), /^reflex-cold-start-/)
    await rm(root, { recursive: true, force: true })
  }
  for (const dir of new Set(used.map(f => dirname(f.core.o.paths.controlSocket)))) {
    if (dirname(dir) !== tmpdir()) continue
    assert.match(basename(dir), /^dsh-reflex-[0-9a-f]{12}$/)
    await rmdir(dir).catch(error => { if (error.code !== 'ENOENT') throw error })
  }
})

async function fixture() {
  const root = await tempDir('reflex-cold-start-')
  // Neither DSH_HOME nor any Reflex child exists, just as on first installation.
  const home = join(root, 'new-dsh-home')
  const paths = reflexPaths(home)
  const warnings: string[] = [], errors: string[] = []
  const options = {
    paths, settings: resolveSettings({}, home), bridge: new FakeBridge(), hostName: 'desktop',
    version: 'test', packageRoot: process.cwd(),
    logger: { debug() {}, info() {}, warn: (s: string) => warnings.push(s), error: (s: string) => errors.push(s) },
  }
  const core = new ReflexCore(options)
  fixtures.push({ root, core })
  return { root, home, paths, core, options, warnings, errors }
}

async function ready(core: ReflexCore) {
  core.start()
  await waitFor(() => core.active?.supervisor.state === 'notInstalled' && existsSync(core.o.paths.controlSocket), 3000)
  expect(core.leader.state).toEqual({ state: 'leader' })
}

async function request(core: ReflexCore, method: string, path: string, rejection?: number) {
  const req = Object.assign(Readable.from(method === 'POST' ? ['{}'] : []), {
    method, url: `/dsh-reflex/api${path}`, headers: { 'content-type': 'application/json' },
  }) as IncomingMessage
  let status = 0, body = ''
  const res = { writeHead: (s: number) => { status = s }, end: (s: string) => { body = s } } as unknown as ServerResponse
  await makeReflexHandler(core, () => rejection)(req, res)
  return { status, body: JSON.parse(body) }
}

it('boots a fresh home and exposes native setup without a helper or rules file', async () => {
  const { home, paths, core, warnings, errors } = await fixture()
  expect(existsSync(home)).toBe(false)
  await ready(core)
  for (const dir of [paths.root, paths.runDir, paths.stateDir, paths.logsDir, paths.dataDir, paths.runsDir]) {
    expect((await stat(dir)).mode & 0o777).toBe(0o700)
  }
  expect(core.active?.rules.status.state).toBe('missing')
  expect(existsSync(paths.helperApp)).toBe(false)
  expect(existsSync(paths.rulesFile)).toBe(false)
  expect(await request(core, 'GET', '/setup')).toMatchObject({
    status: 200, body: { phase: 'idle', installed: false, helper: null },
  })
  // Test the actual cold-start core and handler, but never build/sign a real helper in this test.
  const start = vi.spyOn(core.active!.setup, 'start').mockImplementation(() => {})
  expect((await request(core, 'POST', '/setup/install', 401)).status).toBe(401)
  expect(start).not.toHaveBeenCalled()
  expect((await request(core, 'POST', '/setup/install')).status).toBe(202)
  expect(start).toHaveBeenCalledOnce()
  expect(warnings.some(s => s.includes('leader lock error'))).toBe(false)
  expect(errors).toEqual([])
})

it('reacquires the lock after a restart and retains the existing rules', async () => {
  const { root, paths, core, options } = await fixture()
  await ready(core)
  const rules = 'version: 1\nrules: []\n'
  expect(existsSync(paths.rulesFile)).toBe(false)
  await writeFile(paths.rulesFile, rules, { mode: 0o600 })
  await core.stop()
  expect(existsSync(paths.leaderLock)).toBe(false)
  const next = new ReflexCore(options)
  fixtures.push({ root, core: next })
  await ready(next)
  expect(next.active?.rules.status.state).toBe('ok')
  expect(await readFile(paths.rulesFile, 'utf8')).toBe(rules)
  expect((await request(next, 'GET', '/setup')).status).toBe(200)
})
