/** Optional, program-owned Git publishing after the meeting files have been saved. */
import { execFile } from 'node:child_process'
import { open, realpath, unlink, readdir } from 'node:fs/promises'
import { isAbsolute, join, relative, resolve } from 'node:path'
import type { ArchiveResult } from './meeting-archive.js'
import { readJson } from './util/fs.js'

export interface MeetingGitResult { commit: string; createdCommit: boolean; remote: 'origin'; branch: 'main' }

export async function publishMeeting(root: string, archived: ArchiveResult, runId: string, signal?: AbortSignal): Promise<MeetingGitResult> {
  const base = await realpath(root)
  const git = (cwd: string, args: string[]): Promise<string> => new Promise((resolve, reject) => {
    execFile('git', args, {
      cwd, timeout: 60_000, maxBuffer: 2_000_000, signal,
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_LITERAL_PATHSPECS: '1' },
    }, (error, stdout, stderr) => {
      if (error) reject(new Error(`Meeting Git ${args[0]} failed: ${stderr.trim() || error.message}`))
      else resolve(stdout.trim())
    })
  })
  const repo = await realpath(await git(base, ['rev-parse', '--show-toplevel']))
  const common = resolve(repo, await git(repo, ['rev-parse', '--git-common-dir']))
  // Coordinate other Reflex publishers, including another DSH process using this worktree.
  const lockPath = join(common, 'reflex-meeting-publish.lock')
  const lock = await open(lockPath, 'wx').catch(() => { throw new Error('Meeting Git publishing is already running (reflex-meeting-publish.lock).') })
  try {
    const requireMain = async () => {
      if (await git(repo, ['symbolic-ref', '--short', 'HEAD']) !== 'main') throw new Error('Meeting Git publishing requires the main branch; archived files were retained.')
    }
    await requireMain()
    await git(repo, ['remote', 'get-url', 'origin'])
    const manifest = await readJson<{ segments: { runId: string }[] }>(archived.manifest)
    if (!manifest?.segments?.length) throw new Error('Meeting archive has no capture segments.')
    const files = Object.values(archived)
    for (const segment of manifest.segments) {
      if (!/^[0-9A-HJKMNP-TV-Z]{26}$/.test(segment.runId)) throw new Error('Invalid meeting capture run id.')
      const capture = join(base, '_reflex-captures', segment.runId)
      for (const file of await readdir(capture)) {
        if (['transcript.md', 'transcript.json', 'raw.jsonl', 'gaps.json', 'metadata.json'].includes(file)) files.push(join(capture, file))
      }
    }
    const paths: string[] = []
    for (const file of files) {
      const path = await realpath(file)
      for (const parent of [base, repo]) {
        const rel = relative(parent, path)
        if (!rel || rel === '..' || rel.startsWith('../') || isAbsolute(rel)) throw new Error('Meeting Git file escapes the archive or repository.')
      }
      paths.push(relative(repo, path))
    }
    const before = await git(repo, ['rev-parse', 'HEAD'])
    // Explicit paths and --only leave unrelated staged and unstaged work out of this commit.
    await git(repo, ['add', '--', ...paths])
    const changes = await git(repo, ['diff', '--cached', '--name-only', '--', ...paths])
    if (changes) {
      await requireMain()
      await git(repo, ['commit', '--only', '-m', `docs: archive Teams meeting ${runId}`, '--', ...paths])
    }
    await requireMain()
    const commit = await git(repo, ['rev-parse', 'HEAD'])
    // An ordinary push rejects remote divergence. Never force, switch branches, or rebase.
    // Push even after a no-op retry, so a previous network failure can recover.
    await git(repo, ['push', 'origin', 'refs/heads/main:refs/heads/main'])
    return { commit, createdCommit: commit !== before, remote: 'origin', branch: 'main' }
  } finally {
    await lock.close()
    await unlink(lockPath)
  }
}
