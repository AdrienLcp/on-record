# Operations

Everything needed to run this site without help: one page per action, each
with its prerequisites, the exact command, what a good run prints, and the
errors met most often.

| Action                         | Command                           | Page                                                                       |
| ------------------------------ | --------------------------------- | -------------------------------------------------------------------------- |
| Deploy                         | `pnpm ship`                       | [deploying.md](deploying.md)                                               |
| Refresh the data now           | `pnpm refresh`                    | [deploying.md](deploying.md), _The nightly refresh_                        |
| Update the dependencies        | `pnpm deps:upgrade`               | [updating-dependencies.md](updating-dependencies.md)                       |
| Create or recreate the hosting | `pnpm hosting:create`             | [hosting.md](hosting.md)                                                   |
| Revise the 2027 race           | `pnpm race:polls`                 | [revising-the-race.md](revising-the-race.md)                               |
| Freeze the European Parliament | `pnpm european-parliament:freeze` | [freezing-the-european-parliament.md](freezing-the-european-parliament.md) |
| Set or renew the secrets       | `pnpm secrets:sync`               | [secrets.md](secrets.md)                                                   |
| A step broke                   | —                                 | [troubleshooting.md](troubleshooting.md)                                   |

## Scripts

Every operation is one command; `--help` on any of them but `deps:upgrade`
(a chain of pnpm commands, which runs anyway) says what it does,
what it needs and how it exits. Exit codes: `0` done, `1` a step failed or
the state was refused (the message says which), `2` a bad option;
`ci:watch --no-wait` exits `3` on a run still going.

| Command                           | What it is for, and when                                                                                                                                         | Writes                                       |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `pnpm ship`                       | Push `main` and follow the `ci.yml` and `refresh.yml` runs it starts; to deploy                                                                                  | pushes `main`                                |
| `pnpm ci:watch [<sha>]`           | The CI run of a commit, job by job, and the failing log when it is red; after a push, or to read a failure (`--workflow refresh.yml` for the deploy)             | nothing                                      |
| `pnpm refresh [--force]`          | Start `refresh.yml` by hand and follow it to its deploy; to refresh the data now, re-deploy `main`, or prove a renewed token                                     | a GitHub Actions run, which deploys the site |
| `pnpm ingest`                     | Download the open data and write the datasets; before `pnpm dev` or `pnpm build` here, or to reproduce a failed _Ingest_ step                                    | `.data/`, `.cache/`                          |
| `pnpm secrets:sync`               | The CI's Cloudflare secrets, from Bitwarden; for a new repository or a renewed token                                                                             | GitHub repository secrets                    |
| `pnpm deps:upgrade`               | Every dependency, pnpm and Biome's config to their latest; when updating them                                                                                    | `package.json`, the lockfile                 |
| `pnpm hosting:create`             | The Pages project, its domain and DNS record, whichever is missing; before the first deploy, or to check                                                         | on Cloudflare, only what is missing          |
| `pnpm race:polls`                 | Each candidate's mean over the polls of the window and what the race file has to change; before revising the race, whenever the polls move                       | nothing                                      |
| `pnpm european-parliament:freeze` | The candidates' votes of the European Parliament's closed terms, read once and kept in the repository; after a change to the list of members or when a term ends | `closed-term-ballots.json.gz`, `.cache/`     |
| `pnpm lighthouse`                 | Every page at 100 in accessibility, best practices and SEO, after `pnpm build`; to reproduce a failed _Lighthouse_ step                                          | `apps/web/lighthouse-reports/`               |

## Where things live

| What                  | Where                                                                                                                                                                                                                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The site              | https://on-record.adrienlcp.com — Cloudflare Pages project `on-record`, deployed by `.github/workflows/refresh.yml`                                                                                                                                                                   |
| Repository            | `AdrienLcp/on-record` on GitHub; a push to `main` runs `.github/workflows/ci.yml` (validates) and `.github/workflows/refresh.yml` (deploys)                                                                                                                                           |
| The data              | Ingested in CI by `refresh.yml` every morning at 07:00 UTC and on every push; the datasets live in that workflow's cache, never in the repo, but for the votes of the European Parliament's closed terms ([freezing-the-european-parliament.md](freezing-the-european-parliament.md)) |
| Secrets               | The personal Bitwarden account, read at run time; never a file in this repository, never a `.env`                                                                                                                                                                                     |
| Hosting identifiers   | `scripts/operations/hosting.ts`                                                                                                                                                                                                                                                       |
| Bitwarden entry names | `scripts/operations/secret-entries.ts`                                                                                                                                                                                                                                                |

## Tools on the machine

- Node 26 and pnpm through corepack (`corepack enable`), as `package.json` pins them.
- The Bitwarden CLI, `bw` — set up once, see [secrets.md](secrets.md).
- The GitHub CLI, `gh`, logged in (`gh auth status`) — `pnpm ship` uses it to
  follow the two workflow runs, and it starts a data refresh by hand. Without
  it, `pnpm ship` still pushes and prints the Actions page to watch.
