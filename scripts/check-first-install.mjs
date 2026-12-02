// Exercise the compiled, published JavaScript, not a mock lock or a prepared home.
// Dependencies stand in for those supplied by the DSH Host; no profile is installed/changed.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, realpath, rm, rmdir, symlink, writeFile } from 'node:fs/promises'
import { createServer, get } from 'node:http'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { setTimeout } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'

const archive = process.argv[2]
assert(archive, 'Pass the npm tarball path')
const entries = execFileSync('tar', ['-tzf', resolve(archive)], { encoding: 'utf8' }).trim().split('\n')
assert(entries.every(p => p.startsWith('package/') && !p.split('/').includes('..')), 'Unsafe tarball entry')
const root = await mkdtemp(join(tmpdir(), 'reflex-package-cold-start-'))
const cores = []
let server
try {
  execFileSync('tar', ['-xzf', resolve(archive), '-C', root])
  const packageRoot = join(root, 'package')
  const pkg = JSON.parse(await readFile(join(packageRoot, 'package.json'), 'utf8'))
  const manifest = JSON.parse(await readFile(join(process.cwd(), 'package.json'), 'utf8'))
  assert.equal(pkg.name, '@sincerity711/dsh-reflex')
  assert.equal(pkg.version, manifest.version)
  // The production bundle gets these peer dependencies from DSH. Use the tested
  // dependency tree without modifying/repacking the tarball or running install hooks.
  await symlink(await realpath(join(process.cwd(), 'node_modules')), join(packageRoot, 'node_modules'), 'dir')
  const { ReflexCore, resolveSettings } = await import(pathToFileURL(join(packageRoot, 'lib/index.js')))
  const { reflexPaths } = await import(pathToFileURL(join(packageRoot, 'lib/paths.js')))
  const { makeReflexHandler } = await import(pathToFileURL(join(packageRoot, 'lib/control/web.js')))
  const home = join(root, 'never-created-dsh-home')
  assert.equal(existsSync(home), false, 'The cold-start home must not be pre-created')
  const paths = reflexPaths(home)
  const errors = [], warnings = []
  const logger = { debug() {}, info() {}, warn: s => warnings.push(s), error: s => errors.push(s) }
  const bridge = { available: false, async deliver() { throw new Error('No model turn should run during setup') } }
  const options = { paths, settings: resolveSettings({}, home), bridge, logger, hostName: 'cold-install-check', version: pkg.version, packageRoot }
  const makeCore = () => { const c = new ReflexCore(options); cores.push(c); return c }
  let core = makeCore()
  const ready = async c => {
    c.start()
    const deadline = Date.now() + 5000
    while (c.active?.supervisor.state !== 'notInstalled' || !existsSync(paths.controlSocket)) {
      assert(Date.now() < deadline, `Cold startup did not become ready: ${JSON.stringify(c.leader.state)}; ${errors.join('; ')}`)
      await setTimeout(10)
    }
    assert.deepEqual(c.leader.state, { state: 'leader' })
  }
  await ready(core)
  assert.equal(existsSync(paths.helperApp), false)
  assert.equal(existsSync(paths.rulesFile), false)
  assert.equal(core.active.rules.status.state, 'missing')
  // This ephemeral loopback fixture is not a replacement DSH server. It exposes
  // only the real package handler while checking first-install setup responses.
  server = createServer((req, res) => {
    void makeReflexHandler(core, () => undefined)(req, res).catch(error => {
      errors.push(String(error)); res.writeHead(500); res.end('{}')
    })
  })
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const readSetup = () => new Promise((resolve, reject) => {
    const req = get({ hostname: '127.0.0.1', port: server.address().port, path: '/dsh-reflex/api/setup', headers: { connection: 'close' } }, res => {
      let text = ''
      res.setEncoding('utf8')
      res.on('data', chunk => { text += chunk })
      res.on('end', () => { try { resolve({ status: res.statusCode, body: JSON.parse(text) }) } catch (e) { reject(e) } })
      res.on('error', reject)
    })
    req.on('error', reject)
  })
  const initial = await readSetup()
  assert.equal(initial.status, 200, 'Setup must not respond notLeader/503 on a fresh installation')
  assert.equal(initial.body.phase, 'idle')
  assert.equal(initial.body.installed, false)
  assert.equal(initial.body.helper, null)
  // Restart also needs to work and must not silently replace an existing user's rules.
  const rules = 'version: 1\nrules: []\n'
  await writeFile(paths.rulesFile, rules, { mode: 0o600 })
  await core.stop()
  assert.equal(existsSync(paths.leaderLock), false)
  core = makeCore()
  await ready(core)
  assert.equal(core.active.rules.status.state, 'ok')
  assert.equal(await readFile(paths.rulesFile, 'utf8'), rules)
  assert.equal((await readSetup()).status, 200)
  assert.equal(warnings.some(s => s.includes('leader lock error')), false)
  assert.deepEqual(errors, [])
  console.log(`Validated ${pkg.name}@${pkg.version}: packed cold startup, setup HTTP 200, missing helper/rules, restart and rule preservation`)
} finally {
  if (server) await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
  for (const core of cores) await core.stop()
  for (const dir of new Set(cores.map(c => dirname(c.o.paths.controlSocket)))) {
    if (dirname(dir) !== tmpdir()) continue
    assert.match(basename(dir), /^dsh-reflex-[0-9a-f]{12}$/)
    await rmdir(dir).catch(error => { if (error.code !== 'ENOENT') throw error })
  }
  // Delete only this exact, freshly allocated test directory; symlinks are not followed.
  assert.equal(dirname(root), tmpdir())
  assert.match(basename(root), /^reflex-package-cold-start-/)
  await rm(root, { recursive: true, force: true })
}
