import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { evaluatePluginCompatibility, getDshRuntimeVersion } from '@deepseek-ai/dsh-app-boot'
import { parse } from 'yaml'
import { describe, expect, it } from 'vitest'

const require = createRequire(import.meta.url)
const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

describe('DSH compatibility contract', () => {
  it('accepts the DSH release used to build and test the plugin without a version exemption', () => {
    expect(getDshRuntimeVersion()).toBe('0.4.0-rc.2')
    expect(evaluatePluginCompatibility(manifest)).toBeUndefined()
    for (const version of ['0.3.0-rc.2', '0.3.0-rc.5', '0.4.0-rc.1', '0.4.0']) {
      expect(evaluatePluginCompatibility(manifest, {}, version)).toBeUndefined()
    }
    const { engines: _engines, ...peersOnly } = manifest
    expect(evaluatePluginCompatibility(peersOnly)).toBeUndefined()
  })

  it('rejects releases below the API baseline and the next major API line', () => {
    for (const version of ['0.2.2-rc.5', '0.3.0-alpha.1', '0.3.0-rc.1', '0.4.0-alpha.3', '0.5.0-rc.1', '0.5.0']) {
      expect(evaluatePluginCompatibility(manifest, {}, version)).toMatchObject({
        runtimeVersion: version, requirements: { 'engines.dsh': manifest.engines.dsh }, exempted: false,
      })
    }
  })

  it('resolves a single target-version DSH dependency tree', () => {
    for (const [name, version] of Object.entries(manifest.devDependencies)) {
      if (!name.startsWith('@deepseek-ai/dsh-')) continue
      expect(version, name).toBe(getDshRuntimeVersion())
      expect(require(`${name}/package.json`).version, name).toBe(version)
    }
    const lock = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'))
    expect(lock.version).toBe(manifest.version)
    expect(lock.packages[''].devDependencies).toEqual(manifest.devDependencies)
    for (const [name, entry] of Object.entries(lock.packages)) {
      if (!name.includes('node_modules/@deepseek-ai/dsh-')) continue
      expect((entry as { version: string }).version, name).toBe(getDshRuntimeVersion())
    }
  })

  it('configures the summarizer preset with workspace-writable filesystem tools and no shell or web tools', () => {
    const patch = parse(readFileSync(new URL('../cordis.patch.yml', import.meta.url), 'utf8'))
    const preset = patch[0].insert.find((entry: any) => entry.id === 'preset-reflex-summarizer')
    const persona = preset.config.plugins.find((entry: any) => entry.name === '@deepseek-ai/dsh-persona')
    expect(persona?.config?.includeRuntimeContext).toBe(true)
    const tools = preset.config.plugins.filter((entry: any) => entry.name.startsWith('@deepseek-ai/dsh-tool-'))
    expect(tools.map((entry: any) => entry.name)).toEqual(['@deepseek-ai/dsh-tool-fs', '@deepseek-ai/dsh-tool-fs-search'])
    expect(tools[0].config).toEqual({ write: true, edit: true, applyPatch: true })
  })
})
