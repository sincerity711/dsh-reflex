import { describe, expect, it } from 'vitest'
import { AssistantStreamAccumulator, createAssistantMessage, createUserMessage } from '@deepseek-ai/dsh-llm'
import { ArraySessionData } from '@deepseek-ai/dsh-session-data'
import { Session } from '@deepseek-ai/dsh-session-store'
import { buildSessionHeader, checkSessionLog, SessionId } from '@deepseek-ai/dsh-session'
import { HostDshBridge, type DshDelivery } from '../src/dispatch/dsh-bridge.js'
import { silentLogger, sleep } from '../src/util/misc.js'

type Listener = (payload: any) => void

/** Minimal stand-in for a DSH Agent: inbox claim → assistant reply → idle. */
class FakeAgent {
  status: 'idle' | 'running' = 'idle'
  private readonly listeners = new Map<string, Set<Listener>>()
  private queue: any[] = []
  private idleWaiters: (() => void)[] = []
  followups: any[] = []
  autoRun = true

  readonly session: Session

  constructor(readonly id: string) {
    const sid = SessionId(id)
    const log = checkSessionLog(sid, buildSessionHeader(sid), undefined, undefined, 'create')
    this.session = Session.fromData(new ArraySessionData(log, {} as never), { mode: 'create' })
  }

  readonly ctx = {
    on: (name: string, fn: Listener) => {
      const set = this.listeners.get(name) ?? new Set()
      set.add(fn)
      this.listeners.set(name, set)
      return () => set.delete(fn)
    },
  }

  emit(name: string, payload: any): void {
    for (const fn of this.listeners.get(name) ?? []) fn({ agent: this, ...payload })
  }

  followup(message: any): void {
    this.followups.push(message)
    this.queue.push(message)
    if (this.status === 'idle' && this.autoRun) void this.runTurn()
  }

  /** Process queued messages: claim, reply, go idle. */
  async runTurn(): Promise<void> {
    this.setStatus('running')
    while (this.queue.length > 0) {
      const m = this.queue.shift()
      await sleep(5)
      this.session.append('user/message', m, { surfaceOp: 'append' })
      this.emit('agent/inbox/claimed', { message: m, turn: 1 })
      await sleep(5)
      this.appendReply(`reply to ${m.id}`)
    }
    this.setStatus('idle')
  }

  appendReply(text: string): void {
    const stream = new AssistantStreamAccumulator()
    const time = Date.now()
    stream.push({ time, chunk: { type: 'block-start', index: 0, blockType: 'text' } })
    stream.push({ time, chunk: { type: 'text-delta', index: 0, text } })
    stream.push({ time, chunk: { type: 'block-end', index: 0, block: { type: 'text', text } } })
    stream.push({ time, chunk: { type: 'finish', reason: { kind: 'stop' } } })
    this.session.append('assistant/message', {
      turn: 1, step: 1,
      message: createAssistantMessage({ content: [{ type: 'text', text }], source: { provider: 'p', model: 'm' } }),
      stream: [...stream.snapshot()],
    }, { surfaceOp: 'append' })
  }

  setStatus(s: 'idle' | 'running'): void {
    this.status = s
    this.emit('agent/status', { status: s })
    if (s === 'idle') for (const w of this.idleWaiters.splice(0)) w()
  }

  whenIdle(): Promise<void> {
    if (this.status === 'idle') return Promise.resolve()
    return new Promise((resolve) => this.idleWaiters.push(resolve))
  }
}

function fakeCtx(existing: Map<string, FakeAgent>, knownPresets: readonly string[] = ['workspace-write', 'danger-full-access']) {
  const created: FakeAgent[] = []
  const createOptions: any[] = []
  const appliedPresets: string[] = []
  const ctx: any = {
    agents: {
      withoutInitiator: (fn: () => any) => fn(),
      create: async (opts: any) => {
        createOptions.push(opts)
        const a = new FakeAgent(opts.sessionId)
        existing.set(opts.sessionId, a)
        created.push(a)
        return { agent: a, dispose: async () => undefined }
      },
    },
    sessionController: {
      resolveAgent: async (id: string) => (existing.has(id) ? { agent: existing.get(id) } : { error: { code: 'not-found', message: 'no session' } }),
    },
    sessions: { flush: async () => true },
    permissionPresets: {
      resolve: (name: string) => {
        if (!knownPresets.includes(name)) throw new Error(`permission: unknown preset "${name}" (known: ${knownPresets.join(', ')})`)
        return {}
      },
      set: (_session: unknown, name: string) => {
        appliedPresets.push(name)
      },
    },
    agentPresets: {
      resolve: async (id?: string) => ({ id: id ?? 'standard' }),
      acquireScope: async () => ({ key: 'k', [Symbol.asyncDispose]: async () => undefined }),
      mount: async () => undefined,
    },
    workspaceRegistry: { create: async (path: string) => ({ path, attachSession: async () => undefined, detachSession: async () => undefined }) },
    agentDefaultModel: { currentSelection: () => ({ provider: 'p', model: 'm' }) },
    sessionTitle: { rename: () => undefined },
  }
  return { ctx, created, createOptions, appliedPresets }
}

function delivery(over: Partial<DshDelivery> = {}): DshDelivery {
  return {
    runId: 'R1', ruleId: 'rule', eventId: 'E1', stepId: 'summarize', target: { kind: 'new' }, onBusy: 'queue',
    agentPreset: 'reflex-summarizer', permissionPreset: 'workspace-write', title: 't', prompt: 'summarize please',
    workspacePath: '/tmp', timeoutMs: 5000, signal: new AbortController().signal, ...over,
  }
}

describe('HostDshBridge', () => {
  it('uses the default environment directory on DSH 0.4 and the workspace path on 0.3', async () => {
    const { ctx, createOptions } = fakeCtx(new Map())
    const bridge = new HostDshBridge(ctx, silentLogger)
    await bridge.deliver(delivery(), async () => undefined)
    expect(createOptions[0].meta.cwd).toBe('/tmp')
    const legacy = await ctx.workspaceRegistry.create('/tmp')
    delete legacy.path
    ctx.workspaceRegistry.create = async () => ({ ...legacy, defaultEnvironmentId: 'primary' })
    ctx.workspaceRegistry.environments = { mainDirectory: (id: string) => '/work/' + id }
    await bridge.deliver(delivery(), async () => undefined)
    expect(createOptions[1].meta.cwd).toBe('/work/primary')
  })

  it('uses the setup model even after the host default changes, including reasoning selection', async () => {
    const { ctx, createOptions } = fakeCtx(new Map())
    ctx.agentDefaultModel.currentSelection = () => ({ provider: 'new-default', model: 'other' })
    const bridge = new HostDshBridge(ctx, silentLogger)
    await bridge.deliver(delivery({ model: { provider: 'configured', model: 'chosen' } }), async () => undefined)
    expect(createOptions[0].agentOptions).toEqual({ provider: 'configured', model: 'chosen' })
    await bridge.deliver(delivery(), async () => undefined)
    expect(createOptions[1].agentOptions).toEqual({ provider: 'new-default', model: 'other' })
  })

  it('new session: waits for claim of this message and idle, returns the reply', async () => {
    const agents = new Map<string, FakeAgent>()
    const { ctx, created } = fakeCtx(agents)
    const bridge = new HostDshBridge(ctx, silentLogger)
    const progress: any[] = []
    const r = await bridge.deliver(delivery(), async (p) => {
      progress.push(p)
    })
    expect(created).toHaveLength(1)
    expect(r.status).toBe('ok')
    expect(r.reply).toBe(`reply to ${progress[0].messageId}`)
    const msg = created[0]!.followups[0]
    expect(msg.source).toMatchObject({ kind: 'dsh-reflex', form: 'notice', ruleId: 'rule', runId: 'R1', eventId: 'E1' })
  })

  it('resumes a consumed message from the current DSH log without sending it again', async () => {
    const agent = new FakeAgent('restored')
    agent.appendReply('an older reply')
    const seqBefore = Number(agent.session.seq)
    const message = createUserMessage({ content: [{ type: 'text', text: 'already delivered' }], source: { kind: 'user' } })
    agent.session.append('user/message', message, { surfaceOp: 'append' })
    agent.appendReply('restored summary')
    const { ctx } = fakeCtx(new Map([[agent.id, agent]]))
    const bridge = new HostDshBridge(ctx, silentLogger)
    const progress: any[] = []
    const result = await bridge.deliver(delivery({
      resume: { sessionId: agent.id, messageId: message.id, seqBefore }, timeoutMs: 100,
    }), async p => { progress.push(p) })
    expect(result).toMatchObject({ status: 'ok', sessionId: agent.id, messageId: message.id, reply: 'restored summary' })
    expect(agent.followups).toEqual([])
    expect(progress).toEqual([])
  })

  it('does not treat a different historical message as the resumed delivery', async () => {
    const agent = new FakeAgent('restored-other')
    agent.session.append('user/message', createUserMessage({ content: [{ type: 'text', text: 'other' }], source: { kind: 'user' } }), { surfaceOp: 'append' })
    agent.appendReply('unrelated reply')
    const { ctx } = fakeCtx(new Map([[agent.id, agent]]))
    const result = await new HostDshBridge(ctx, silentLogger).deliver(delivery({
      resume: { sessionId: agent.id, messageId: 'not-claimed', seqBefore: 0 }, timeoutMs: 30,
    }), async () => undefined)
    expect(result.status).toBe('timed_out')
    expect(agent.followups).toEqual([])
  })

  it('resumes queued work by observing its later claim without duplicating the message', async () => {
    const agent = new FakeAgent('restored-pending')
    agent.autoRun = false
    const message = createUserMessage({ content: [{ type: 'text', text: 'queued before restart' }], source: { kind: 'user' } })
    agent.followup(message)
    const { ctx } = fakeCtx(new Map([[agent.id, agent]]))
    const result = new HostDshBridge(ctx, silentLogger).deliver(delivery({
      resume: { sessionId: agent.id, messageId: message.id, seqBefore: 0 },
    }), async () => undefined)
    await sleep(5)
    await agent.runTurn()
    expect(await result).toMatchObject({ status: 'ok', reply: `reply to ${message.id}` })
    expect(agent.followups).toHaveLength(1)
  })

  it('busy session + queue: follow-up waits for its own claim (not the current turn) — never steer', async () => {
    const agents = new Map<string, FakeAgent>()
    const busy = new FakeAgent('s1')
    busy.autoRun = false
    busy.status = 'running'
    agents.set('s1', busy)
    const { ctx } = fakeCtx(agents)
    const bridge = new HostDshBridge(ctx, silentLogger)
    let settled = false
    const p = bridge.deliver(delivery({ target: { kind: 'session', sessionId: 's1', fallbackToNew: false } }), async () => undefined).then((r) => {
      settled = true
      return r
    })
    await sleep(30)
    // The current turn ends without claiming our message: not done yet.
    busy.setStatus('idle')
    await sleep(20)
    expect(settled).toBe(false)
    expect(busy.followups).toHaveLength(1)
    await busy.runTurn()
    const r = await p
    expect(r.status).toBe('ok')
    expect(r.reply).toContain('reply to')
  })

  it('busy session + skip / new-session', async () => {
    const agents = new Map<string, FakeAgent>()
    const busy = new FakeAgent('s1')
    busy.status = 'running'
    agents.set('s1', busy)
    const { ctx, created } = fakeCtx(agents)
    const bridge = new HostDshBridge(ctx, silentLogger)
    const skipped = await bridge.deliver(delivery({ onBusy: 'skip', target: { kind: 'session', sessionId: 's1', fallbackToNew: false } }), async () => undefined)
    expect(skipped.status).toBe('skipped')
    expect(busy.followups).toHaveLength(0)
    const fresh = await bridge.deliver(delivery({ onBusy: 'new-session', target: { kind: 'session', sessionId: 's1', fallbackToNew: false } }), async () => undefined)
    expect(fresh.status).toBe('ok')
    expect(created).toHaveLength(1)
  })

  it('timeout marks the step timed out without cancelling the turn', async () => {
    const agents = new Map<string, FakeAgent>()
    const stuck = new FakeAgent('s1')
    stuck.autoRun = false
    agents.set('s1', stuck)
    const { ctx } = fakeCtx(agents)
    const bridge = new HostDshBridge(ctx, silentLogger)
    const r = await bridge.deliver(delivery({ timeoutMs: 50, target: { kind: 'session', sessionId: 's1', fallbackToNew: false } }), async () => undefined)
    expect(r.status).toBe('timed_out')
    expect(stuck.followups).toHaveLength(1)
  })

  it('missing fixed session: error, or a new one when falling back (per-correlation)', async () => {
    const { ctx, created } = fakeCtx(new Map())
    const bridge = new HostDshBridge(ctx, silentLogger)
    const err = await bridge.deliver(delivery({ target: { kind: 'session', sessionId: 'gone', fallbackToNew: false } }), async () => undefined)
    expect(err.status).toBe('error')
    const ok = await bridge.deliver(delivery({ target: { kind: 'session', sessionId: 'gone', fallbackToNew: true } }), async () => undefined)
    expect(ok.status).toBe('ok')
    expect(created).toHaveLength(1)
  })

  it('defaults to workspace-write, falls back from unavailable read-only, and rejects unknown presets', async () => {
    const dshDefault = fakeCtx(new Map(), ['workspace-write', 'danger-full-access'])
    const bridge = new HostDshBridge(dshDefault.ctx, silentLogger)
    await bridge.deliver(delivery({ permissionPreset: undefined }), async () => undefined)
    await bridge.deliver(delivery({ permissionPreset: 'read-only' }), async () => undefined)
    expect(dshDefault.appliedPresets).toEqual(['workspace-write', 'workspace-write'])
    await expect(bridge.deliver(delivery({ permissionPreset: 'nonexistent' }), async () => undefined)).rejects.toThrow('unknown preset "nonexistent"')

    const withReadOnly = fakeCtx(new Map(), ['read-only', 'workspace-write', 'danger-full-access'])
    await new HostDshBridge(withReadOnly.ctx, silentLogger).deliver(delivery({ permissionPreset: 'read-only' }), async () => undefined)
    expect(withReadOnly.appliedPresets).toEqual(['read-only'])
  })
})
