import { readFile } from 'node:fs/promises'
import { runInNewContext } from 'node:vm'
import { describe, expect, it, vi } from 'vitest'

describe('Reflex client locale', () => {
  it('registers complete English and Chinese dictionaries and the locale-aware slot', async () => {
    let plugin: any
    const source = await readFile(new URL('../src/client.js', import.meta.url), 'utf8')
    runInNewContext(source, { window: { __ModuleLoader__: { load: ({ factory }: any) => { plugin = factory(() => ({})) } } }, fetch: async () => ({ ok: true, json: async () => ({}) }), setTimeout, clearTimeout })
    let dictionaries: any, options: any
    const registered: any[] = []
    const ctx = { locale: { register: (_name: string, data: any) => { dictionaries = data }, getSnapshot: () => ({ active: 'en' }), subscribe: () => () => {} }, effect: (f: () => void) => f(), slots: { inject: (_name: string, f: () => void) => f(), register: (o: any) => { options = o; registered.push(o) } } }
    plugin.apply(ctx)
    expect(plugin.inject).toContain('locale')
    expect(source).not.toContain('@deepseek-ai/dsh-client-ui-primitives')
    expect(Object.keys(dictionaries.zh).sort()).toEqual(Object.keys(dictionaries.en).sort())
    expect(dictionaries.en.settingsConflict).toContain('Refresh')
    expect(dictionaries.zh.settingsConflict).toContain('刷新')
    expect(dictionaries.en.monitoringEnable).toContain('Enable')
    expect(dictionaries.zh.monitoringEnable).toContain('开启')
    expect(dictionaries.zh.monitoringTrustInfo).toContain('信任')
    expect(dictionaries.en.monitoringDisable).toContain('Turn off')
    expect(dictionaries.zh.monitoringAttach).toContain('恢复')
    expect(dictionaries.zh.monitoringResumeRunsHelp).toContain('只恢复')
    expect(registered.map((r) => r.name)).toEqual(['plugins.bundle.activation', 'plugins.row.config', 'plugins.bundle.config'])
    expect(options).toMatchObject({ name: 'plugins.bundle.config', key: '@sincerity711/dsh-reflex', locale: 'dsh-reflex' })
  })

  it('retries locale sync after startup and propagates later changes', async () => {
    vi.useFakeTimers()
    try {
      let plugin: any, change: () => void = () => {}, language = 'zh', dispose: (() => void) | undefined
      const requests: string[] = []
      const fetch = vi.fn(async (_url: string, options: any) => {
        requests.push(JSON.parse(options.body).locale)
        if (requests.length === 1) throw new Error('server not ready')
        return { ok: true, json: async () => ({}) }
      })
      const source = await readFile(new URL('../src/client.js', import.meta.url), 'utf8')
      runInNewContext(source, { window: { __ModuleLoader__: { load: ({ factory }: any) => { plugin = factory(() => ({})) } } }, fetch, setTimeout, clearTimeout })
      const ctx = { locale: { register: () => {}, getSnapshot: () => ({ active: language }), subscribe: (f: () => void) => { change = f; return () => {} } }, effect: (f: () => any, name: string) => { const cleanup = f(); if (name === 'dsh-reflex: menu locale') dispose = cleanup }, slots: { inject: (_name: string, f: () => void) => f(), register: () => {} } }
      plugin.apply(ctx)
      await vi.advanceTimersByTimeAsync(2000)
      expect(requests).toEqual(['zh', 'zh'])
      language = 'en'; change()
      await vi.advanceTimersByTimeAsync(0)
      expect(requests).toEqual(['zh', 'zh', 'en'])
      dispose?.()
    } finally { vi.useRealTimers() }
  })

  it('surfaces non-JSON HTTP failures clearly and shows Retry instead of monitoringLoading on tab failures', async () => {
    let plugin: any, App: any
    const source = await readFile(new URL('../src/client.js', import.meta.url), 'utf8')
    let mockResponse = { ok: false, status: 400, text: async () => '' }
    const pendingEffects: Array<() => any> = []
    let runEffects = false
    const React = {
      Fragment: 'fragment',
      createElement: (type: any, props: any, ...children: any[]) => ({ type, props, children }),
      useEffect: (fn: () => any) => { if (runEffects) pendingEffects.push(fn()) },
      useState: (value: any) => [value, () => {}],
      useSyncExternalStore: () => ({ active: 'en' }),
    }
    const states: any[] = []
    let cursor = 0
    const trackedReact = {
      ...React,
      useState: (init: any) => {
        const idx = cursor++
        if (!(idx in states)) states[idx] = init
        return [states[idx], (next: any) => { states[idx] = typeof next === 'function' ? next(states[idx]) : next }]
      },
    }
    runInNewContext(source, {
      window: { __ModuleLoader__: { load: ({ factory }: any) => { plugin = factory((name: string) => name === 'react' ? trackedReact : ({})) } } },
      fetch: async () => mockResponse,
      setTimeout,
      clearTimeout,
      setInterval: () => 1,
      clearInterval: () => {},
    })
    const ctx = {
      locale: { register: () => {}, getSnapshot: () => ({ active: 'en' }), subscribe: () => () => {} },
      effect: () => {},
      slots: { inject: (_name: string, f: () => void) => f(), register: (o: any, comp: any) => { if (o.name === 'plugins.bundle.config') App = comp } },
    }
    plugin.apply(ctx)

    // Extract RulesPanel via rendering App with activeTab='rules'
    const t = (key: string) => key === 'unknownError' ? 'The request failed. Please try again.' : key === 'unauthorized' ? 'Access denied.' : key === 'retry' ? 'Retry' : key
    const findByType = (node: any, pred: (n: any) => boolean): any => {
      if (!node || typeof node !== 'object') return undefined
      if (pred(node)) return node
      for (const child of node.children || []) {
        const hit = findByType(child, pred)
        if (hit) return hit
      }
      return undefined
    }
    cursor = 0
    App({ t })
    // Switch activeTab (first useState in App) to 'rules'
    states[0] = 'rules'
    cursor = 0
    const appTree = App({ t })
    const rulesEl = findByType(appTree, n => typeof n.type === 'function' && n.type.name === 'RulesPanel')
    expect(rulesEl).toBeDefined()

    // Initial loading shows tabLoading, not monitoringLoading
    const rulesStart = cursor
    runEffects = true
    const loadingNode = rulesEl.type({ t, onNotice: () => {}, onError: () => {} })
    runEffects = false
    expect(loadingNode.children[0]).toBe('tabLoading')

    // After empty HTTP 400 resolves, RulesPanel shows error detail and Retry button
    await new Promise(resolve => setTimeout(resolve, 0))
    cursor = rulesStart
    const errorNode = rulesEl.type({ t, onNotice: () => {}, onError: () => {} })
    const alert = findByType(errorNode, n => n.props?.role === 'alert')
    const retryBtn = findByType(errorNode, n => n.children?.[0] === 'Retry')
    expect(alert.children[0]).toContain('The request failed. Please try again. (HTTP 400)')
    expect(retryBtn).toBeDefined()

    // Plain-text 401 maps to unauthorized instead of unknownError
    mockResponse = { ok: false, status: 401, text: async () => 'unauthorized' }
    cursor = rulesStart
    retryBtn.props.onClick()
    await new Promise(resolve => setTimeout(resolve, 0))
    cursor = rulesStart
    const authNode = rulesEl.type({ t, onNotice: () => {}, onError: () => {} })
    expect(findByType(authNode, n => n.props?.role === 'alert').children[0]).toBe('Access denied.')
    for (const dispose of pendingEffects) if (typeof dispose === 'function') dispose()
  })
})
