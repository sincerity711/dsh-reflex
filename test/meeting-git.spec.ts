import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { publishMeeting } from '../src/meeting-git.js'

const exec = promisify(execFile), roots: string[] = []
const id = '01AAAAAAAAAAAAAAAAAAAAAAAA'
const git = async (cwd: string, ...args: string[]) => (await exec('git', args, { cwd, env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' } })).stdout.trim()
afterEach(async () => { await Promise.all(roots.splice(0).map(path => rm(path, { recursive: true, force: true }))) })

async function setup() {
  const root = await mkdtemp(join(tmpdir(), 'reflex-git-')); roots.push(root)
  const remote = join(root, 'remote.git'), repo = join(root, 'repo')
  await git(root, 'init', '--bare', remote)
  await mkdir(repo); await git(repo, 'init', '-b', 'main')
  await git(repo, 'config', 'user.name', 'Test'); await git(repo, 'config', 'user.email', 'test@example.invalid')
  await git(repo, 'config', 'commit.gpgsign', 'false')
  await writeFile(join(repo, 'other.md'), 'original')
  await git(repo, 'add', '.'); await git(repo, 'commit', '-m', 'initial')
  await git(repo, 'remote', 'add', 'origin', remote); await git(repo, 'push', 'origin', 'main')
  const archive = join(repo, 'Meetings'), folder = join(archive, 'Meeting [one]')
  const capture = join(archive, '_reflex-captures', id)
  await mkdir(folder, { recursive: true }); await mkdir(capture, { recursive: true })
  const files = { note: join(archive, 'Meeting [one].md'), summary: join(folder, 'ai-summary.md'), transcript: join(folder, 'transcript.md'), manifest: join(folder, 'reflex.json') }
  for (const file of Object.values(files)) await writeFile(file, file === files.manifest ? JSON.stringify({ segments: [{ runId: id }] }) : 'meeting content')
  await writeFile(join(capture, 'transcript.md'), 'original captions')
  return { root, remote, repo, archive, files }
}

describe('meeting Git publishing', () => {
  it('pushes only this meeting, preserves unrelated staged/unstaged files, and retries without duplicate commits', async () => {
    const h = await setup()
    await writeFile(join(h.repo, 'other.md'), 'unrelated staged change'); await git(h.repo, 'add', 'other.md')
    await writeFile(join(h.repo, 'private.md'), 'unrelated untracked change')
    const result = await publishMeeting(h.archive, h.files, id)
    expect(result.createdCommit).toBe(true)
    expect(await git(h.remote, 'rev-parse', 'main')).toBe(result.commit)
    expect(await git(h.repo, 'show', 'HEAD:other.md')).toBe('original')
    expect(await git(h.repo, 'diff', '--cached', '--name-only')).toBe('other.md')
    expect(await readFile(join(h.repo, 'private.md'), 'utf8')).toBe('unrelated untracked change')
    expect(await git(h.repo, 'show', `HEAD:Meetings/_reflex-captures/${id}/transcript.md`)).toBe('original captions')
    expect(await publishMeeting(h.archive, h.files, id)).toMatchObject({ commit: result.commit, createdCommit: false })
  })

  it('refuses another branch without committing or switching branches', async () => {
    const h = await setup(); await git(h.repo, 'switch', '-c', 'work')
    const before = await git(h.repo, 'rev-parse', 'HEAD')
    await expect(publishMeeting(h.archive, h.files, id)).rejects.toThrow('main branch')
    expect(await git(h.repo, 'rev-parse', 'HEAD')).toBe(before)
    expect(await git(h.repo, 'branch', '--show-current')).toBe('work')
  })

  it('retains the local commit and summary on a non-fast-forward rejection, then retries once reconciled', async () => {
    const h = await setup(), other = join(h.root, 'other')
    await git(h.root, 'clone', '-b', 'main', h.remote, other)
    await git(other, 'config', 'user.name', 'Test'); await git(other, 'config', 'user.email', 'test@example.invalid')
    await writeFile(join(other, 'remote.md'), 'remote change')
    await git(other, 'add', '.'); await git(other, 'commit', '-m', 'remote change'); await git(other, 'push', 'origin', 'main')
    const remoteHead = await git(h.remote, 'rev-parse', 'main')
    await expect(publishMeeting(h.archive, h.files, id)).rejects.toThrow('push failed')
    expect(await git(h.remote, 'rev-parse', 'main')).toBe(remoteHead)
    expect(await readFile(h.files.summary, 'utf8')).toBe('meeting content')
    await git(h.repo, 'fetch', 'origin'); await git(h.repo, 'merge', '--no-edit', 'origin/main')
    const head = await git(h.repo, 'rev-parse', 'HEAD')
    expect(await publishMeeting(h.archive, h.files, id)).toMatchObject({ commit: head, createdCommit: false })
    expect(await git(h.remote, 'rev-parse', 'main')).toBe(head)
  })
})
