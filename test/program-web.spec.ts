import { Readable } from 'node:stream'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { expect, it, vi } from 'vitest'
import { makeReflexHandler } from '../src/control/web.js'
import { ProgramsState } from '../src/helper/programs.js'
import type { ProgramManifest } from '../src/helper/protocol.js'
import type { ReflexCore } from '../src/core.js'
import { silentLogger } from '../src/util/misc.js'

const manifest: ProgramManifest = {
  id: 'teams', version: '0.2.8', description: 'Teams monitor', apps: ['com.microsoft.teams2'], capabilities: ['read', 'prepareWeb'],
  actions: [], emits: ['teams.meeting.started'], tasks: ['captureCaptions'], binarySize: 2048, binaryDigest: 'a'.repeat(64),
  config: {}, protocolVersion: 1, stallTimeoutSec: 120, lingerSec: 180,
}

function fixture() {
  let enabled = false, needsConfirm = false, helperState = 'disabled', paused = false, pausedAll = false
  let meetingStatus: Record<string, unknown> = { meeting: 'idle' }
  const commandRequest = vi.fn(async (_method: string, _params: Record<string, unknown>) => {
    meetingStatus = { meeting: 'in_meeting', title: 'Standup' }
    return { requestId: 'command-1', status: {}, error: null }
  })
  const confirmEnable = vi.fn(async (value: ProgramManifest, reviewed: boolean, fingerprint: string) => {
    if (!reviewed) throw new Error('必须先查看并确认程序申请的访问范围')
    if (fingerprint !== ProgramsState.fingerprint(value)) throw new Error('程序访问范围已变化，请刷新后重新查看')
    enabled = true; needsConfirm = false; helperState = 'running'
    return { enabled: true, text: '已启用 teams 0.2.8。' }
  })
  const active = {
    installedPrograms: vi.fn(async () => [manifest]),
    status: vi.fn(async () => ({
      programs: [{ id: 'teams', installed: true, enabled: enabled && !needsConfirm, needsConfirm, required: true, apps: manifest.apps, capabilities: manifest.capabilities,
        state: needsConfirm ? helperState : enabled ? 'running' : 'disabled', status: meetingStatus }],
      helper: { helper: { axTrusted: true } }, paused, pausedAll,
    })),
    setup: { status: vi.fn(async () => ({ installed: true })) },
    supervisor: { client: { isClosed: false, request: commandRequest } },
    programs: { confirmEnable, disable: vi.fn(async () => { enabled = false; helperState = 'disabled' }) },
    pushPrograms: vi.fn(async () => { helperState = 'disabled' }),
    resume: vi.fn(async () => { paused = false; pausedAll = false }),
  }
  const core = { active, o: { logger: silentLogger } } as unknown as ReflexCore
  return { core, active, confirmEnable, commandRequest, setMeeting: (value: Record<string, unknown>) => { meetingStatus = value },
    setUpgrade: () => { enabled = true; needsConfirm = true; helperState = 'running' }, pause: (all: boolean) => { paused = all; pausedAll = all } }
}

async function request(core: ReflexCore, method: string, path: string, body?: unknown, rejected?: number) {
  const req = Object.assign(Readable.from(body === undefined ? [] : [JSON.stringify(body)]), {
    url: `/dsh-reflex/api${path}`, method, headers: body === undefined ? {} : { 'content-type': 'application/json' },
  }) as IncomingMessage
  let code = 0, text = ''
  const res = { writeHead: (status: number) => { code = status }, end: (value: string) => { text = value ?? '' } } as unknown as ServerResponse
  await makeReflexHandler(core, () => rejected)(req, res)
  return { code, body: text ? JSON.parse(text) as Record<string, any> : null }
}

it('exposes the real Teams state and exact access request to the plugin page', async () => {
  const { core } = fixture()
  const response = await request(core, 'GET', '/programs/teams')
  expect(response.code).toBe(200)
  expect(response.body?.program).toMatchObject({
    installed: true, enabled: false, binaryIdentityVerified: true, state: 'disabled', apps: ['com.microsoft.teams2'], capabilities: ['read', 'prepareWeb'],
    emits: ['teams.meeting.started'], tasks: ['captureCaptions'], fingerprint: ProgramsState.fingerprint(manifest),
  })
  expect(response.body?.helper).toEqual({ installed: true, connected: true, axTrusted: true })
})

it('only enables after an authorized UI request explicitly accepts the displayed manifest', async () => {
  const { core, active, confirmEnable } = fixture()
  const blocked = await request(core, 'POST', '/programs/teams/enable', { reviewed: false, fingerprint: ProgramsState.fingerprint(manifest) })
  expect(blocked.code).toBe(400)
  expect(blocked.body?.code).toBe('reviewRequired')
  expect(confirmEnable).toHaveBeenCalledWith(manifest, false, ProgramsState.fingerprint(manifest))
  confirmEnable.mockClear()

  const unauthorized = await request(core, 'POST', '/programs/teams/enable', { reviewed: true, fingerprint: ProgramsState.fingerprint(manifest) }, 401)
  expect(unauthorized.code).toBe(401)
  expect(confirmEnable).not.toHaveBeenCalled()

  const enabled = await request(core, 'POST', '/programs/teams/enable', { reviewed: true, fingerprint: ProgramsState.fingerprint(manifest) })
  expect(enabled.code).toBe(200)
  expect(confirmEnable).toHaveBeenCalledWith(manifest, true, ProgramsState.fingerprint(manifest))
  expect(active.pushPrograms).toHaveBeenCalledOnce()
  expect(enabled.body?.program).toMatchObject({ enabled: true, state: 'running' })
})

it('allows the user to stop Teams monitoring from the plugin UI', async () => {
  const { core, active, confirmEnable } = fixture()
  await confirmEnable(manifest, true, ProgramsState.fingerprint(manifest))
  const response = await request(core, 'POST', '/programs/teams/disable', {})
  expect(response.code).toBe(200)
  expect(active.programs.disable).toHaveBeenCalledWith('teams')
  expect(active.pushPrograms).toHaveBeenCalledOnce()
  expect(response.body?.program).toMatchObject({ enabled: false, state: 'disabled' })
})

it('reattaches a suppressed meeting only when its current correlation id matches', async () => {
  const state = fixture()
  await state.confirmEnable(manifest, true, ProgramsState.fingerprint(manifest))
  state.setMeeting({ meeting:'suppressed', attachSupported:true, attachCorrelationId:'call-1' })

  const stale = await request(state.core, 'POST', '/programs/teams/attach', { correlationId:'wrong-call' })
  expect(stale.code).toBe(400)
  expect(stale.body?.code).toBe('meetingNotAttachable')
  expect(state.commandRequest).not.toHaveBeenCalled()

  const attached = await request(state.core, 'POST', '/programs/teams/attach', { correlationId:'call-1' })
  expect(attached.code).toBe(200)
  expect(state.commandRequest).toHaveBeenCalledWith('programs.command', expect.objectContaining({
    id:'teams', command:expect.objectContaining({ correlationId:'call-1', action:'attach' }),
  }), 20_000)
  expect(attached.body?.program.status).toMatchObject({ meeting:'in_meeting', title:'Standup' })
})

it('stops a running program as soon as refreshed code requires renewed consent', async () => {
  const state = fixture()
  state.setUpgrade()
  const response = await request(state.core, 'GET', '/programs/teams')
  expect(state.active.pushPrograms).toHaveBeenCalledOnce()
  expect(response.body?.program).toMatchObject({ enabled: false, needsConfirm: true, state: 'disabled' })
})

it('offers a UI route to resume a global Reflex pause', async () => {
  const state = fixture(); state.pause(true)
  const response = await request(state.core, 'POST', '/resume', {})
  expect(response.code).toBe(200)
  expect(state.active.resume).toHaveBeenCalledOnce()
  expect(response.body?.pausedAll).toBe(false)
})
