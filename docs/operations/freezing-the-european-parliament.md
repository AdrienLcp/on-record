# Freezing the European Parliament's closed terms

The candidates' roll-call votes of the terms that ended (July 2009 to July
2024) are not read by the nightly run: their files never change, weigh more
than a gigabyte and take hours to ask for. They are read once, here, and the
listed members' ballots are committed as
`apps/ingest/src/domain/european-parliament-votes/closed-term-ballots.json.gz`,
which `pnpm ingest` reads in place of those terms. The running term is read
by `pnpm ingest` itself.

Run it when `presidential-candidate-members.ts`
(`packages/protocol/src/european-parliament/`) changes (a candidate who sat
in the European Parliament enters or leaves the list), or when a term ends
and `parliament-terms.ts` closes it. `pnpm ingest` refuses a file frozen for
another list or other terms (`stale_closed_terms`).

## Freeze — `pnpm european-parliament:freeze`

Prerequisites: the network, and `curl` on the path (Windows 11 and the CI
image have it). The Parliament's file server answers 403 to Node's `fetch`
and serves curl, so the XML files of 2009–2019 are downloaded with curl.

```powershell
pnpm european-parliament:freeze
```

Expected: one `sitting_read` line per sitting day, then `closed_terms_frozen`
with, for each term, the sitting days read, each member's ballots and how
many carry the French title of the text voted. It downloads only what
`.cache/open-data/european-parliament/` lacks, two seconds between requests
as the Parliament's `robots.txt` asks: about 1.1 GB and three hours from an
empty cache, a few minutes once it is filled. Nothing is written when a
sitting cannot be read, and a second run goes on from the files already
downloaded.

Then commit `closed-term-ballots.json.gz` with the change that needed it, and
run `pnpm ingest` to check the records
(`.data/european-parliament/members/<id>.json`).

| Error                                                | Fix                                                                                                                                                                                                             |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `download_failed` on a `RegData` address, `HTTP 403` | The file server refused the request: check `curl --version` runs, wait and run it again. Never work around it with another client's name.                                                                       |
| `download_failed`, `the Parliament did not serve …`  | The API is down or slow: run it again later, it goes on from the cache.                                                                                                                                         |
| `invalid_raw_file`, `number … is printed as …`       | The internal number of a member in `presidential-candidate-members.ts` belongs to someone else in the XML: find the right one in a file of a day the member voted (`docs/data-sources.md`, _How a vote reads_). |
| `ballot_without_seat`, `member_without_seat`         | A ballot falls on a day the member's file gives no seat for, or a listed member never sat: the member's number is wrong, or the Parliament's file changed.                                                      |
| `stale_closed_terms` from `pnpm ingest`              | The committed file was frozen for another list of members or other terms: run the freeze and commit its file.                                                                                                   |

## A new member in the list

1. `presidential-candidate-members.ts`: the public number, the one in the
   address of the member's page on the Parliament's site, and for a member
   who sat before July 2019 the internal number the XML files print beside
   their name (`MepId`). The freeze fails if that number is printed beside
   another family name.
2. `pnpm european-parliament:freeze`, then `pnpm ingest`.
3. Commit the list and the frozen file together.

## A term that ends

`parliament-terms.ts`: give the running term its last day and add the next
one. The sitting days of the 7th and 8th terms are listed in
`roll-call-file-days.ts` because nothing publishes them; later terms take
theirs from the API. Freeze, ingest, commit.
