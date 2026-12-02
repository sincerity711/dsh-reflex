import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { expect, it, vi } from 'vitest'
import type { HelperClient } from '../src/helper/client.js'
import { HelperSupervisor } from '../src/helper/supervisor.js'
import { reflexPaths } from '../src/paths.js'
import { silentLogger, sleep } from '../src/util/misc.js'
import { tempDir, waitFor } from './helpers.js'

it('waits instead of spinning while the helper is missing, and reset retries immediately', async () => {
  const root = await tempDir('reflex-supervisor-cold-')
  const supervisor = new HelperSupervisor({
    paths: reflexPaths(join(root, 'new-home')), clientName: 'test', clientVersion: 'test',
    autoLaunch: true, logger: silentLogger,
  })
  const attempts = vi.spyOn(supervisor as unknown as { connectOrLaunch(): Promise<HelperClient | undefined> }, 'connectOrLaunch')
  try {
    supervisor.start()
    await waitFor(() => supervisor.state === 'notInstalled')
    await sleep(100)
    expect(attempts).toHaveBeenCalledTimes(1)
    // Installation invokes reset; it must not wait for the 60-second missing-helper retry.
    supervisor.reset()
    await waitFor(() => attempts.mock.calls.length === 2)
    await sleep(100)
    expect(attempts).toHaveBeenCalledTimes(2)
    expect(supervisor.state).toBe('notInstalled')
  } finally {
    await supervisor.stop()
    assert.equal(dirname(root), tmpdir())
    assert.match(basename(root), /^reflex-supervisor-cold-/)
    await rm(root, { recursive: true, force: true })
  }
})

it('connects immediately when installation wakes the missing-helper wait and closes on stop', async () => {
  const root = await tempDir('reflex-supervisor-cold-')
  const supervisor = new HelperSupervisor({
    paths: reflexPaths(join(root, 'new-home')), clientName: 'test', clientVersion: 'test',
    autoLaunch: true, logger: silentLogger,
  })
  const client = Object.assign(new EventEmitter(), {
    isClosed: false,
    close: vi.fn(() => { if (client.isClosed) return; client.isClosed = true; client.emit('close', 'stopped') }),
  })
  const target = supervisor as unknown as { connectOrLaunch(): Promise<HelperClient | undefined> }
  const missing = target.connectOrLaunch.bind(supervisor)
  const attempts = vi.spyOn(target, 'connectOrLaunch')
    .mockImplementationOnce(missing)
    .mockResolvedValue(client as unknown as HelperClient)
  try {
    supervisor.start()
    await waitFor(() => supervisor.state === 'notInstalled')
    await sleep(100)
    supervisor.reset()
    await waitFor(() => supervisor.state === 'connected')
    expect(attempts).toHaveBeenCalledTimes(2)
    expect(supervisor.client).toBe(client)
    await supervisor.stop()
    expect(client.close).toHaveBeenCalled()
    expect(client.isClosed).toBe(true)
    expect(supervisor.client).toBeUndefined()
    expect(supervisor.state).toBe('stopped')
  } finally {
    await supervisor.stop()
    assert.equal(dirname(root), tmpdir())
    assert.match(basename(root), /^reflex-supervisor-cold-/)
    await rm(root, { recursive: true, force: true })
  }
})
