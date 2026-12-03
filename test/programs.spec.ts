import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, expect, it } from 'vitest'
import { ProgramsState } from '../src/helper/programs.js'
import type { ProgramManifest } from '../src/helper/protocol.js'

const roots: string[] = []
afterEach(async () => { await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true }))) })

const manifest: ProgramManifest = {
  id: 'teams', version: '0.2.8', description: 'Teams monitor', apps: ['com.microsoft.teams2'], capabilities: ['read', 'prepareWeb'],
  actions: [], emits: ['teams.meeting.started'], tasks: ['captureCaptions'], binarySize: 2048, binaryDigest: 'a'.repeat(64),
  config: {}, protocolVersion: 1, stallTimeoutSec: 120, lingerSec: 180,
}

it('refuses to run or authorize a native program without a verifiable binary digest', async () => {
  const root = await mkdtemp(join(tmpdir(), 'reflex-program-unverified-')); roots.push(root)
  const programs = new ProgramsState(root, () => ({}))
  await programs.load()
  const unverified: ProgramManifest = { ...manifest }
  delete unverified.binaryDigest

  expect(ProgramsState.expansion(unverified, undefined)).toEqual(['program binary identity unavailable'])
  await expect(programs.confirmEnable(unverified, true, ProgramsState.fingerprint(unverified))).rejects.toThrow('无法校验本机程序二进制身份')
  await expect(programs.enable(unverified, undefined)).rejects.toThrow('无法校验本机程序二进制身份')
  expect(programs.get('teams')).toBeUndefined()
})

it('turns monitoring off while retaining the previous access review for a later opt-in', async () => {
  const root = await mkdtemp(join(tmpdir(), 'reflex-program-disable-')); roots.push(root)
  const programs = new ProgramsState(root, () => ({}))
  await programs.load()
  await programs.confirmEnable(manifest, true, ProgramsState.fingerprint(manifest), 1000)
  await programs.disable('teams')

  expect(programs.get('teams')).toMatchObject({ enabled: false, confirmed: { binaryDigest: 'a'.repeat(64) } })
  expect(programs.desired([manifest], { version: 1, rules: [] })[0]?.enabled).toBe(false)
  await programs.confirmEnable(manifest, true, ProgramsState.fingerprint(manifest), 2000)
  expect(programs.desired([manifest], { version: 1, rules: [] })[0]?.enabled).toBe(true)
})

it('binds command confirmation codes to the exact manifest they presented', async () => {
  const root = await mkdtemp(join(tmpdir(), 'reflex-program-confirm-')); roots.push(root)
  const programs = new ProgramsState(root, () => ({}))
  await programs.load()
  const first = await programs.enable(manifest, undefined, 1000)
  const firstCode = /--confirm (\S+)/.exec(first.text)?.[1]
  expect(firstCode).toBeDefined()

  const changed = { ...manifest, tasks: ['newTask'] }
  const stale = await programs.enable(changed, firstCode, 1001)
  expect(stale.enabled).toBe(false)
  expect(programs.get('teams')).toBeUndefined()
  const currentCode = /--confirm (\S+)/.exec(stale.text)?.[1]
  expect(currentCode).toBeDefined()
  await expect(programs.enable(changed, currentCode, 1002)).resolves.toMatchObject({ enabled: true })
})

it('persists plugin-UI approval only for the exact access manifest the user reviewed', async () => {
  const root = await mkdtemp(join(tmpdir(), 'reflex-programs-')); roots.push(root)
  const programs = new ProgramsState(root, () => ({}))
  await programs.load()
  const fingerprint = ProgramsState.fingerprint(manifest)

  await expect(programs.confirmEnable(manifest, false, fingerprint, 1000)).rejects.toThrow('必须先查看并确认')
  await expect(programs.confirmEnable(manifest, true, 'stale-fingerprint', 1000)).rejects.toThrow('访问范围已变化')
  await expect(programs.confirmEnable({ ...manifest, tasks: ['newTask'] }, true, fingerprint, 1000)).rejects.toThrow('访问范围已变化')
  await expect(programs.confirmEnable({ ...manifest, binaryDigest: 'b'.repeat(64) }, true, fingerprint, 1000)).rejects.toThrow('访问范围已变化')
  await expect(programs.confirmEnable({ ...manifest, config: { ...manifest.config, scanSec: 5 } }, true, fingerprint, 1000)).rejects.toThrow('访问范围已变化')
  expect(programs.get('teams')).toBeUndefined()

  await expect(programs.confirmEnable(manifest, true, fingerprint, 2000)).resolves.toMatchObject({ enabled: true })
  expect(programs.desired([manifest], { version: 1, rules: [] })[0]?.enabled).toBe(true)
  expect(programs.get('teams')?.confirmed).toMatchObject({
    apps: ['com.microsoft.teams2'], capabilities: ['read', 'prepareWeb'], actions: [], version: '0.2.8', binarySize: 2048, binaryDigest: 'a'.repeat(64),
  })
  const saved = JSON.parse(await readFile(join(root, 'programs.json'), 'utf8')) as { programs: Record<string, { enabled: boolean; grantedActions: string[] }> }
  expect(saved.programs.teams).toMatchObject({ enabled: true, grantedActions: [] })
  const binaryChanged = { ...manifest, binaryDigest: 'b'.repeat(64) }
  expect(programs.views([binaryChanged], { version: 1, rules: [] })[0]?.needsConfirm).toBe(true)
  expect(programs.desired([binaryChanged], { version: 1, rules: [] })[0]?.enabled).toBe(false)

  const expanded = { ...manifest, capabilities: [...manifest.capabilities, 'newCapability'] }
  await expect(programs.confirmEnable(expanded, true, fingerprint, 3000)).rejects.toThrow('访问范围已变化')
  expect(programs.desired([expanded], { version: 1, rules: [] })[0]?.enabled).toBe(false)
})
