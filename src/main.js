import './style.css'

const REPO = 'sshbar/SSHBar'

// Which download fits this visitor. The hero button links straight to that file.
const PRIMARY = {
  windows: { pattern: /^SSHbar-Setup-.*\.exe$/, label: 'Download for Windows', kind: 'installer' },
  linux: { pattern: /\.AppImage$/, label: 'Download for Linux', kind: 'AppImage' },
  android: { pattern: /-android\.apk$/, label: 'Download for Android', kind: 'APK' },
  'mac-arm64': { pattern: /-mac-arm64\.dmg$/, label: 'Download for Mac', kind: 'Apple Silicon' },
  'mac-x64': { pattern: /-mac-x64\.dmg$/, label: 'Download for Mac', kind: 'Intel' },
}

// Browsers say "Intel" in every Mac's user agent. Chromium-based ones can tell the real processor;
// elsewhere (Safari, Firefox) the button points at the two Mac downloads instead of guessing.
async function macKind() {
  try {
    const { architecture } = await navigator.userAgentData.getHighEntropyValues(['architecture'])
    if (architecture === 'arm') return 'mac-arm64'
    if (architecture === 'x86') return 'mac-x64'
  } catch {
    // not available in this browser
  }
  return null
}

function detectOs() {
  const ua = navigator.userAgent
  if (/Android/i.test(ua)) return 'android'
  if (/Windows/i.test(ua)) return 'windows'
  if (/Macintosh|Mac OS X|iPhone|iPad/i.test(ua)) return 'mac'
  if (/Linux|X11/i.test(ua)) return 'linux'
  return null
}

const megabytes = (bytes) => `${Math.round(bytes / 1e6)} MB`

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en', { year: 'numeric', month: 'long', day: 'numeric' })
}

function markYourPlatform(os) {
  const el = os && document.querySelector(`.platform[data-os="${os}"]`)
  if (!el) return
  el.classList.add('is-yours')
  el.parentElement.prepend(el)
}

async function fillRelease(os) {
  let release
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    })
    if (!res.ok) return
    release = await res.json()
  } catch {
    return // offline or rate-limited: the links still go to the latest release page
  }

  const version = release.tag_name.replace(/^v/, '')
  document.getElementById('release-line').textContent =
    `Version ${version}, released ${formatDate(release.published_at)}.`

  for (const link of document.querySelectorAll('a[data-asset]')) {
    const asset = release.assets.find((a) => new RegExp(link.dataset.asset).test(a.name))
    if (!asset) continue
    link.href = asset.browser_download_url
    const size = link.parentElement.querySelector('.size')
    if (size) size.textContent = megabytes(asset.size)
  }

  const primary = PRIMARY[os === 'mac' ? await macKind() : os]
  if (os === 'mac' && !primary) {
    const button = document.getElementById('hero-download')
    button.textContent = 'Download for Mac'
    document.getElementById('hero-meta').innerHTML = `Version ${version}, for Apple Silicon and Intel. <a href="#download">Choose yours</a>`
    return
  }
  const asset = primary && release.assets.find((a) => primary.pattern.test(a.name))
  if (asset) {
    const button = document.getElementById('hero-download')
    button.textContent = primary.label
    button.href = asset.browser_download_url
    document.getElementById('hero-meta').innerHTML =
      `Version ${version}, ${primary.kind}, ${megabytes(asset.size)}. <a href="#download">Other downloads</a>`
  }
}

const os = detectOs()
markYourPlatform(os)
fillRelease(os)
