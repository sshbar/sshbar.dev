// Downloads the screenshots and icon the site uses from the app's repository, so the site and the
// app's README always show the same images (they're made there by scripts/demo-linux.sh).
// Set SSHBAR_REPO to a local checkout of the app to copy from it instead, e.g. while remaking them.
// public/media is git-ignored.
import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = 'sshbar/SSHBar'
const BRANCH = 'master'

// [path in the app's repository, name served under /media]
const FILES = [
  ['docs/media/hero.png', 'hero.png'],
  ['docs/media/snippet-suggestions.gif', 'snippet-suggestions.gif'],
  ['docs/media/jump-host.gif', 'jump-host.gif'],
  ['docs/media/file-transfer.gif', 'file-transfer.gif'],
  ['docs/media/android.png', 'android.png'],
  ['build/icon.svg', 'icon.svg'],
  ['build/icons/256x256.png', 'icon-256.png'],
]

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'media')
await rm(out, { recursive: true, force: true })
await mkdir(out, { recursive: true })

const local = process.env.SSHBAR_REPO

await Promise.all(
  FILES.map(async ([from, to]) => {
    if (local) return copyFile(join(local, from), join(out, to))
    const url = `https://raw.githubusercontent.com/${REPO}/${BRANCH}/${from}`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`)
    await writeFile(join(out, to), Buffer.from(await res.arrayBuffer()))
  }),
)

console.log(`media ${local ? `copied from ${local}` : `downloaded from ${REPO}`} into public/media`)
