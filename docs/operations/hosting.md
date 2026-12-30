# Hosting

| Piece       | Provider                                | Identifier                                                               |
| ----------- | --------------------------------------- | ------------------------------------------------------------------------ |
| The site    | Cloudflare Workers, account `431a5290…` | `on-record`, the `name` in `apps/web/cloudflare.config.ts`               |
| Its address | Custom domain, zone `adrienlcp.com`     | `on-record.adrienlcp.com` (`domains`), its DNS record kept by Cloudflare |

It is a Worker with no code, which serves the built `apps/web/dist/` as static
assets; an unknown address answers `index.html`. The response headers are in
`apps/web/public/_headers`, the redirects in `apps/web/public/_redirects`.
Workers caps a version at 20,000 files and 25 MiB a file;
`packages/protocol/src/deploy-budget.ts` keeps the build under 15,000 files
([`docs/architecture.md`](../architecture.md)).

The CI secrets that let GitHub deploy to Cloudflare are covered in
[secrets.md](secrets.md).

## Create or recreate it

Nothing to run apart from a deploy: it creates the Worker if it is missing, its
custom domain and the DNS record. After deleting the Worker by mistake, deploy
again with `pnpm refresh` ([deploying.md](deploying.md)).

## Deploy by hand

The last resort, when CI cannot deploy: from a clean clone of `main` only (it
ships whatever the folder holds). The prerender needs the datasets, so
`.data/` must be there: copy it from the main checkout, or run `pnpm ingest`
(it downloads the open data, several hundred MB). Unlock first
([secrets.md](secrets.md), _Unlocking_), then in that terminal:

```powershell
pnpm install --frozen-lockfile; pnpm ingest; pnpm build
```

```powershell
$env:CLOUDFLARE_ACCOUNT_ID = "431a529079f2d76802b95056e39950f0"; $env:CLOUDFLARE_API_TOKEN = bw get password "Cloudflare Pages token"; pnpm --filter @on-record/web exec cf deploy ./dist
```

Close the terminal afterwards: it holds the token. This skips the Lighthouse
gate CI applies: `pnpm lighthouse` runs it locally after the build (once per
machine first: `pnpm --filter @on-record/web exec playwright install chromium`).

## Common errors

| Message                                                                               | Fix                                                                                                                                                               |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A `Bitwarden …` message                                                               | See [secrets.md](secrets.md).                                                                                                                                     |
| `Authentication error [code: 10000]`                                                  | The Cloudflare token lacks a permission listed in [secrets.md](secrets.md), or expired: renew it.                                                                 |
| A record for `on-record.adrienlcp.com` already exists                                 | Another record holds the name: dashboard → _adrienlcp.com → DNS → Records_, delete it, deploy again.                                                              |
| The site answers `522` or a certificate error                                         | The certificate is not issued yet: wait ten minutes. Still failing: dashboard → _Workers & Pages → on-record → Settings → Domains & Routes_.                      |
| `… over the budget of 15000 per deployment` (prerender), or `too_many_files` (ingest) | The output crossed the 15,000-file budget kept under Workers' cap: see `packages/protocol/src/deploy-budget.ts` and [`docs/architecture.md`](../architecture.md). |
