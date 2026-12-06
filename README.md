# sshbar.dev

The website of [SSHbar](https://github.com/sshbar/SSHBar), a free SSH client for Windows, Linux
and Android. Plain HTML, CSS and a little JavaScript, built with Vite and served by a Cloudflare
Worker on [sshbar.dev](https://sshbar.dev).

```bash
npm install
npm run dev       # local dev server
npm run build     # writes dist/
npm run deploy    # build and deploy with wrangler (needs `npx wrangler login` once)
```

| Page | File |
|---|---|
| Home | `index.html` |
| Code signing policy and privacy | `code-signing-policy.html` |
| Not found | `404.html` |

## Screenshots

The screenshots aren't stored here. `npm run dev` and `npm run build` download them from the
app's repository (`docs/media` and the icon in `build/`) into `public/media`, so the site and the
app's README always match. The list is in `scripts/fetch-media.mjs`.

To use a local checkout of the app instead, for example while remaking the screenshots:

```bash
SSHBAR_REPO=../SSHBar npm run dev
```

## Downloads

The version number and download links come from the GitHub API, in the visitor's browser
(`src/main.js`). If that call fails, every link still goes to the latest release page.

## Cloudflare

`wrangler.jsonc` serves `dist/` as static assets, connects `sshbar.dev` to the Worker on deploy,
and serves `404.html` for unknown paths.

To deploy on every push instead of by hand, connect this repository to the Worker in the
Cloudflare dashboard (*Workers & Pages → sshbar-dev → Settings → Builds*) with build command
`npm run build` and deploy command `npx wrangler deploy`. The site doesn't rebuild when only the
app's screenshots change, so run a deploy after remaking them.

## License

MIT, except the SSHbar name and logo. See [LICENSE](LICENSE).
