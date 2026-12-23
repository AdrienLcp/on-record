# Data sources

Verified on 2026-10-01 by downloading the files. Each section stands alone:
read only the one for the source being touched.

## Assemblée nationale

Base: `https://data.assemblee-nationale.fr/static/openData/repository/17/`
(17th legislature, from July 2024). Licence Ouverte / Open Licence (Etalab):
free reuse, source must be cited.

| Dataset                           | Path                                                                                                               | Zip    | Unzipped                                                                               |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------ | -------------------------------------------------------------------------------------- |
| Scrutins                          | `loi/scrutins/Scrutins.json.zip`                                                                                   | 26 MB  | 173 MB, one JSON per scrutin (8,434 on 2026-10-01)                                     |
| Active deputies, mandates, organs | `amo/deputes_actifs_mandats_actifs_organes/AMO10_deputes_actifs_mandats_actifs_organes.json.zip`                   | 5 MB   | 13 MB                                                                                  |
| Full history                      | `amo/tous_acteurs_mandats_organes_xi_legislature/AMO30_tous_acteurs_tous_mandats_tous_organes_historique.json.zip` | ?      | ?                                                                                      |
| Amendments                        | `loi/amendements_div_legis/Amendements.json.zip`                                                                   | 310 MB | 868 MB, one JSON per amendment (128,723 on 2026-10-06)                                 |
| Legislative files                 | `loi/dossiers_legislatifs/Dossiers_Legislatifs.json.zip`                                                           | 10 MB  | 60 MB: 3,167 files under `dossierParlementaire/`, 7,195 under `document/` (2026-10-02) |
| Debates                           | `vp/syceronbrut/syseron.xml.zip`                                                                                   | 56 MB  | XML only                                                                               |

- Refreshed nightly (Last-Modified between 22:00 and 06:00 UTC), no published
  schedule, no rate limit seen.
- Every zip sends `ETag` and `Last-Modified`: ingestion uses conditional GETs
  and does nothing when the file has not changed.
- **AMO50 is stale** (last modified 2024-07-11). Use AMO10 for current
  deputies, AMO30 for deputies who left during the legislature — votes
  reference both.

### Scrutin (`json/VTANR5L17V<n>.json` → `.scrutin`)

- `uid`, `numero`, `dateScrutin`, `titre`, `objet.libelle`,
  `objet.dossierLegislatif`, `demandeur.texte`, `sort.code`
  (`adopté` / `rejeté`).
- `typeVote.codeTypeVote`: `SPO` ordinary public vote, `SPS` solemn vote,
  `MOC` motion of censure.
- `syntheseVote.decompte`: totals for, against, abstention, non-voting.
- `ventilationVotes.organe.groupes.groupe[]`: per group `organeRef`,
  `vote.positionMajoritaire`, and `vote.decompteNominatif` with `pours`,
  `contres`, `abstentions`, `nonVotants`, each holding `.votant`.
- A votant: `acteurRef`, `mandatRef`, `parDelegation`, and for non-voters
  `causePositionVote` (e.g. `MG`, member of the government).
- `miseAuPoint`: same buckets — the votes deputies declared after the fact
  (1,544 scrutins have at least one).

### Traps

- **Every value is a string**, numbers and booleans included.
- **An empty bucket is `null`.**
- **A bucket with one voter is an object, not an array** (35,671 times).
  Normalise every bucket to an array at the boundary, in one place.
- The group in `ventilationVotes` is the group at the vote; for a deputy's own
  page, compute group membership from dated mandates, never from the current
  group.

### Acteur (`json/acteur/PA<n>.json` → `.acteur`)

- The id is `uid["#text"]`. `etatCivil`, `profession`, `uri_hatvp` (the link
  to HATVP), `mandats.mandat[]`.
- Group mandate: `typeOrgane: "GP"`, `dateDebut`, `dateFin` (null while
  active), `organes.organeRef`. A group change is several GP mandates.
- Seat mandate (`typeOrgane: "ASSEMBLEE"`): `election.lieu.numDepartement`,
  `numCirco`, `refCirconscription`.

### Organe (`json/organe/PO<n>.json`)

`uid`, `codeType` (`GP` for groups), `libelle`, `libelleAbrege`,
`viMoDe.dateDebut/dateFin`, `couleurAssociee` (official group colour).

### Dossier législatif (`json/dossierParlementaire/DLR<…>.json` → `.dossierParlementaire`)

- `uid`, `titreDossier.titre`, `procedureParlementaire.libelle`,
  `actesLegislatifs.acteLegislatif[]`: a tree of steps (`codeActe` such as
  `AN1-DEBATS-DEC`, `CMP-DEBATS-AN-DEC`), each with its own
  `actesLegislatifs` (`null` on a leaf).
- A decision step names the scrutin it was taken by in `voteRefs.voteRef`
  (`VTANR5L17V<n>`). Ingest uses it to give a scrutin the file its own JSON
  leaves out: on 2026-10-02, 53 of the 64 solemn votes and motions of censure
  with no `objet.dossierLegislatif` got one this way.
- The `document/` folder (texts, reports) is not read.

### Traps

- **Some decisions carry no `voteRefs`** although a solemn vote took them:
  the first readings of the narcotrafic and PNACO texts (1 April 2025,
  scrutins 1194 and 1195), and scrutins 2957 and 2958. Several files are
  decided in the same sitting, so the sitting (`reunionRef` against the
  scrutin's `seanceRef`) cannot pair them either. They stay without a file:
  nothing in the data says which one, and ingest does not guess.
- **A motion of censure is cited by two files**: the bill, and the
  "engagement de responsabilité" file of the 49.3 it answers. Ingest links
  no file then.
- **`voteRefs` is not limited to Assemblée scrutins of the 17th**: on
  2026-10-02 it held 261 `VTANR5L17V`, 29 `VTANR5L15`/`L16` and 2
  `VTSNR5L17V` refs, whose numbers collide with this legislature's. Only
  `VTANR5L17V<n>` is read.
- `voteRefs.voteRef` was always a single string on 2026-10-02; read it as a
  list anyway.

### Amendment (`json/<DLR>/<text uid>/<amendment uid>.json` → `.amendement`)

- **Never unzipped at once.** 128k small files took ~30 min to extract to
  disk, and concatenating them overflows a string (512 MB). Ingest inflates
  and parses one entry at a time (`visitJsonFiles`), feeding fflate 1 MB at a
  time: one push of the whole zip overflows its stack. 530 s for a full run,
  310 MB download included; ~50 s of parsing when the zip is cached.
- The legislative file is **only in the zip path**; `json/incorrect_data/`
  (149 amendments) has none, and some dirs are files of the 11th, 15th or
  16th legislature that the 17th took up again.
- Author: `signataires.auteur.typeAuteur` `Député`, `Rapporteur` (on behalf
  of a committee) or `Gouvernement` (left out of the per-deputy files).
  Co-signatories `signataires.cosignataires.acteurRef`: an array, a single
  string, or an empty block; median 9, up to 189. Kept as a count per deputy
  only: a group co-signs its members' amendments by the hundred.
- Outcome: `cycleDeVie.sort` is a plain string (`Adopté`, `Rejeté`, `Tombé`,
  `Non soutenu`, `Retiré`) and empty on 45% of them; the rest comes from
  `etatDesTraitements.etat.code`: `RT` withdrawn, `IR` (article 40) and every
  `IRR…` code inadmissible (the reason is in `sousEtat`), `AC` / `ET` pending.
- `exposeSommaire` is HTML with hex entities; ingest keeps its first 200
  characters, cut on a word. The full text stays on the official page.
- Article: `pointeurFragmentTexte.division.articleDesignationCourte`
  (`ART. 3`, `APRÈS ART. 1ER BIS`, `ART.S 3 TER À 3 OCTIES`, `TITRE`); the web
  says it in plain French (`article-designation.ts`). The letters of inserted
  articles stay capitals (`3 bis A`).
- Official page:
  `https://www.assemblee-nationale.fr/dyn/17/amendements/<text><part>/<organ>/<number>`,
  `<text>` the four digits after `B`/`BTC` in the uid (zero-padded: `0324`),
  `<part>` `A`/`C` for the first/second part of a budget (`P1`/`P2`),
  `<number>` without `I-`/`II-` and without `(Rect)`. Checked in a browser on
  2026-10-06 on a sitting, a committee, a budget part, a zero-padded text
  and a rectified amendment; `curl` gets 503 (anti-bot).

### Traps

- **No structured link to the scrutin that decided it**, either side. Ingest
  parses the scrutin title (`l'amendement n° 2194…`) and matches its
  `seanceRef` with the amendment's `seanceDiscussionRef` and bare number.
  Kept only when one amendment answers and both outcomes agree (234
  ambiguous and 58 contradictory pairs are dropped, not guessed); identical
  amendments of the same sitting inherit the link. 9,415 deputy amendments
  linked on 2026-10-06.
- **Government amendments share the numbering**: they stay in the link index
  even though no deputy file lists them.
- The same amendment tabled in committee then for the sitting is two
  records; 396 duplicates on (text, organ, number) exist besides.
- Empty fields are `{"@xsi:nil": "true"}` as often as `null`.

## Find my deputy

Verified on 2026-10-01. All Licence Ouverte. Ingest reads the first five;
the browser calls the geocoder.

| Source                                                                     | URL                                                                                                                                                                                                                                                                                            | Format                                                       | Validators          |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------- |
| Commune ↔ constituency table (Ministère de l'Intérieur, 2012 updated 2017) | `https://static.data.gouv.fr/resources/circonscriptions-legislatives-table-de-correspondance-des-communes-et-des-cantons-pour-les-elections-legislatives-de-2012-et-sa-mise-a-jour-pour-les-elections-legislatives-2017/20170411-141128/Table_de_correspondance_circo_legislatives2017-1.xlsx` | XLSX, 1.7 MB, one row per commune or per canton of a commune | ETag, Last-Modified |
| Current communes (INSEE, COG 2026)                                         | `https://www.insee.fr/fr/statistiques/fichier/8740222/v_commune_2026.csv` (+ `v_commune_comer_2026.csv` overseas collectivities, `v_mvt_commune_2026.csv` moves)                                                                                                                               | CSV, UTF-8, quoted                                           | **none**            |
| Postcodes (La Poste, hexasmal)                                             | `https://data.laposte.fr/data-fair/api/v1/datasets/laposte-hexasmal/raw`                                                                                                                                                                                                                       | CSV `;`, **Latin-1**                                         | Last-Modified       |
| Constituency contours                                                      | `https://static.data.gouv.fr/resources/contours-geographiques-des-circonscriptions-legislatives/20240613-191520/circonscriptions-legislatives-p10.geojson`                                                                                                                                     | GeoJSON, 5.4 MB, 559 features, already at 4 decimals         | ETag, Last-Modified |
| Geocoder (Base Adresse Nationale, IGN Géoplateforme)                       | `https://data.geopf.fr/geocodage/search?q=…&citycode=<INSEE>&autocomplete=1&limit=6`                                                                                                                                                                                                           | JSON, CORS open, no key, 50 req/s per IP                     | —                   |

The data.gouv.fr API (`https://www.data.gouv.fr/api/1/datasets/<slug>/`) lists
each dataset's resources. The 2024 results files and INSEE's polling-station
table (REU) were checked as a newer commune ↔ constituency source: none carries
the constituency.

### Traps

- **The table predates the mergers.** 35,494 table communes against 34,963
  current ones (COG 2026). Codes are followed through `v_mvt_commune` moves
  (COM → COM, from 2016) to today's commune; a commune merged across a
  boundary keeps every constituency of its former parts. Fallbacks, in order:
  a restored commune is placed like the merger it left (7), a commune of a
  one-constituency territory takes it (3, Wallis-et-Futuna's kingdoms), a
  commune the table never listed takes its canton's constituency when the
  canton lies in one (6, the Meuse "villages morts pour la France"). Result
  on 2026-10-01: 1 table line unmatched (Wallis-et-Futuna as a whole),
  **0 current commune unplaced**; the run fails if one ever is.
- **Overseas letters.** The Ministry codes overseas departments `ZA`…`ZX`
  in the table and the contours (`ZA` = 971, `ZM` = 976, `ZP` = 987,
  `ZX` = 977 for Saint-Barthélemy and Saint-Martin); table commune numbers
  overseas keep only their last two INSEE digits meaningful (`ZM 501` =
  97601). `ZZ` (French abroad) has no commune.
- **insee.fr sends no ETag nor Last-Modified**: the files are compared byte
  for byte with the cached copy, so an unchanged night stays a no-op.
- **COG**: delegated and associated communes have no `DEP`; Wallis' three
  kingdoms are `CIR`, not `COM`, in the overseas file. INSEE lists
  Saint-Martin under 978, the Assemblée seats it with Saint-Barthélemy (977).
- **La Poste lists Paris, Lyon and Marseille by arrondissement** (75115…):
  their postcodes are folded into the commune.
- **134 communes are split** between constituencies (Paris 18, Marseille 7,
  Lyon 4, and merged communes): only these need an address, and only their
  constituencies' contours are shipped.
- `api-adresse.data.gouv.fr` now redirects to `data.geopf.fr/geocodage`.
  `citycode=75056` matches addresses of every Paris arrondissement.

### Datasets built

| Dataset                                                                                 | Files | Raw                       | gzip                                 |
| --------------------------------------------------------------------------------------- | ----- | ------------------------- | ------------------------------------ |
| `assembly/communes.json` (index: `[code, name, postcodes, department, constituencies]`) | 1     | 1.55 MB                   | 380 KB, read only once someone types |
| `assembly/constituency-contours/<department>.json`                                      | 66    | 2.1 MB                    | largest 71 KB                        |
| `assembly/highlights.json` (latest 10 solemn votes, 5 motions of censure)               | 1     | 5 KB                      | 1 KB                                 |
| `assembly/amendments/<deputyId>.json` (tabled amendments, co-signature count)           | 649   | 47.8 MB (largest 1.07 MB) | ≈ 6 MB                               |
| `assembly/legislative-files.json` (titles of the files amendments cite)                 | 1     | 42 KB                     | not measured                         |

## Senate

Licence Ouverte v2.0 (https://data.senat.fr/licence/): name « Sénat —
data.senat.fr » and the update date; never suggest the Senate endorses the site.

Two PostgreSQL plain-text dumps, nightly around 01:45 UTC, ETag + Last-Modified:

- `https://data.senat.fr/data/dosleg/dosleg.zip` (16 MB → `dosleg.sql` 126 MB)
- `https://data.senat.fr/data/senateurs/export_sens.zip` (8.5 MB → 59 MB)

Read without PostgreSQL (`infrastructure/pg-dump-reader.ts`): each
`COPY <table> (<columns>) FROM stdin;` block is tab-separated lines up to a
line `\.`; `\N` is NULL; backslash escapes as in COPY text format. Both dumps
parse in ≈ 5 s. The `ODSEN_*` JSON/CSV files on data.senat.fr are stale: not
used.

### Tables used

| Table                                        | What                                  | Notes                                                                                                                                                                                                                                                                   |
| -------------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scr`                                        | one scrutin, key (`sesann`, `scrnum`) | `sesann` = year the session opened (October); numbers restart each session → id `2025-340`. `scrint` title, `scrdat` day only, `scrpou` for, `scrcon` against, `scrvot` for + against + abstention, `scrsuf` for + against. No outcome column: adopted ⇔ for > against. |
| `votsen`                                     | one row per senator per scrutin       | `posvotcod` 1 for, 2 against, 3 abstention, 4 no part; `stavotidt` 8 presiding, 9 government, 12 recusal; `senmatdel` set = cast by delegation; `votsenmar` `*` = made a mise au point.                                                                                 |
| `corscr`                                     | sentences announcing mises au point   | Name the senators, or « les membres du groupe <full name> ».                                                                                                                                                                                                            |
| `date_seance` → `lecass` → `lecture` → `loi` | the bill a scrutin belongs to         | `scr.code` = `date_seance.code`; `lecidt` may be NULL; `loi.signet` is the dossier path, `loient` its short name.                                                                                                                                                       |
| `sen`                                        | every person who ever sat             | `quacod` M. / Mme / Mlle gives the gender (`senfem` is wrong for some); `sendaiurl` is the HATVP page.                                                                                                                                                                  |
| `elusen`                                     | seat mandates                         | `typmancod` is often NULL: every row is a Senate seat. `dptnum` → `dpt`.                                                                                                                                                                                                |
| `memgrppol`                                  | dated group memberships               | `AUCUN` = between election and group formation; some rows have no start date.                                                                                                                                                                                           |
| `grppol`                                     | groups by lasting code                | `grppolliccou` short name, `grppollilcou` full name (the one `corscr` uses). Codes outlive renames: `UMP` = Les Républicains, `LREM` = RDPI, `RTLI` = Les Indépendants.                                                                                                 |
| `dpt`                                        | constituencies by Senate number       | `dptcod` official code, `dptlib` name; French people abroad split in « (Série 1/2) ».                                                                                                                                                                                   |

### Traps

1. **Mojibake**: Windows-1252 punctuation stored as C1 controls (U+0092 for ’,
   U+0096 –, U+009C œ…) in titles and sentences; repaired at read.
2. **Scrutins missing from `scr`** (13 since 2023-10, among them whole-budget
   votes and art. 50-1 declarations): numbering gaps, yet `votsen` holds their
   ballots. Listed as missing with the official link; a gap after a session's
   last published number cannot be seen.
3. **No absence**: since 2023-10-02 every senator has a row on every scrutin
   (groups vote for their members). Participation means nothing here.
4. **Solemn votes** have no flag: a delegated ballot marks one (27 since 2023).
5. **Mises au point**: 1,267 of 1,272 flags tied to a sentence; the rest (a
   misspelt name, no sentence at all) are left out, never guessed.
6. `scrdat` has no time: within a day, order by number.
7. **A sentence repeated on the next scrutin**: `corscr` sometimes copies a
   sitting's sentence onto the following scrutin, where the flagged senator's
   ballot already holds the intended position (8 since 2023). Such a
   correction changes nothing and is left out, counted as
   `unchangedCorrections` in the run's report.
8. **An empty export**: from 2026-11-05 02:43 GMT, `export_sens.zip` was a
   444-byte archive whose `export_sens.sql` held only the dump header, no
   table. Its validation refuses it and the last good copy stands in.

### Datasets built (2026-10-06, full run)

| Dataset                                    | Files | Raw     | Largest file | gzip                |
| ------------------------------------------ | ----- | ------- | ------------ | ------------------- |
| `senate/senators.json`                     | 1     | 172 KB  | —            | 23 KB               |
| `senate/groups.json`                       | 1     | 1 KB    | —            | —                   |
| `senate/scrutins.json` (index and missing) | 1     | 469 KB  | —            | 52 KB               |
| `senate/scrutins/<session>-<block>.json`   | 11    | 25.8 MB | 2.8 MB       | 131 KB for `2025-2` |
| `senate/senators/<id>.json`                | 441   | 33.2 MB | 99 KB        | 3 KB                |

- 455 files, 59 MB raw: the whole run writes 1,927 files, and the built site
  3,280 with 1,235 prerendered documents, under the 15,000 limit.
- 909 scrutins (27 solemn), 13 missing, 441 senators, 10 groups; 1,267
  corrections kept, 8 unchanged, 5 unmatched.

## HATVP

Licence Ouverte (https://www.hatvp.fr/open-data/: « les déclarations publiées
par la Haute Autorité sont librement réutilisables »). Cite « HATVP » and the
list's date.

- Index: `https://www.hatvp.fr/livraison/opendata/liste.csv` (3.2 MB, UTF-8
  without BOM, `;`, CRLF, one row per document of every declarant). No ETag;
  `If-Modified-Since` answers 304. Read with the ingest's CSV reader
  (`infrastructure/csv-reader.ts`, over `csv-parse`).
- Declarations: `https://www.hatvp.fr/livraison/dossiers/<file>`, the PDF
  named in `nom_fichier`, the XML in `open_data`. The file name carries the
  declaration's id, so its content never changes: each XML is downloaded once
  into `.cache/open-data/hatvp-declarations/` and never asked for again. Once
  the publisher stops answering, the rest of the run asks for none: those
  people show the list without the summary, counted as
  `unavailableInterestFiles`.
- The merged `https://www.hatvp.fr/livraison/merge/declarations.xml` (80+ MB)
  is not used: it has no id to join the list on.
- Lobbying registry (AGORA,
  `https://www.hatvp.fr/agora/opendata/agora_repertoire_opendata.json`, 138 MB):
  not used. Activities do not name deputies, only categories of officials.

### Columns used (`liste.csv`)

| Column                           | What                                                                                                                                                                            |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type_mandat`                    | `depute` / `senateur` keep the row; other mandates (mayor, MEP…) are left out.                                                                                                  |
| `type_document`                  | `dia` interests, `diam` its update; `dsp`, `dspm`, `dspfm` assets at start, change, end of mandate. Other documents (`appreciation`, empty status) are left out unchecked.      |
| `statut_publication`             | `Livrée`, `Déclaration déposée - publication à venir`, `… publication en préfecture à venir`, `En cours`, `Déclaration non déposée`, `dispense`. Any other value fails the run. |
| `date_depot`, `date_publication` | ISO days (the notice says DD/MM/YYYY), empty while `En cours`.                                                                                                                  |
| `nom_fichier`, `open_data`       | File names; checked to hold no separator, since they become cache paths.                                                                                                        |
| `url_dossier`                    | The person's page below hatvp.fr; the same on all their rows.                                                                                                                   |
| `id_origine`                     | Assemblée uid without `PA` (`841729`), Senate matricule (`21077M`); sometimes empty.                                                                                            |

### Unit declaration XML (`<declaration>`)

Nine sections, each `<xDto><items><items>…</items></items><neant>…</neant></xDto>`:
`activProfCinqDerniereDto`, `activConsultantDto`, `participationDirigeantDto`,
`participationFinanciereDto`, `activProfConjointDto`, `fonctionBenevoleDto`,
`mandatElectifDto`, `activCollaborateursDto`, `observationInteretDto`.
Parsed with `fast-xml-parser` (`infrastructure/xml-reader.ts`), every value a
string. Read: the label and organisation of each line, `dateDebut` /
`dateFin` (`MM/yyyy`), `conservee`. Never read: amounts, comments, and
`general/declarant` (birth date, contact details withheld). The spouse's
activities and the collaborators are third parties: only their count is kept.

### Traps

1. **Assets are never republished.** `dsp`/`dspm`/`dspfm` rows say `Livrée`
   with a file name, but the PDF answers 404: a parliamentarian's asset
   declaration is only consultable in the prefecture by registered voters
   (electoral code LO 135-2), and divulging it is an offence. The protocol
   refuses a link on one (`declarationSchema`), the web never draws one, and
   the page only says whether it was filed and when.
2. **Match order**: `id_origine`, then the number ending the chamber's
   `uri_hatvp` / `sendaiurl` against `url_dossier`, then the name with
   accents, case, word order and the namesake suffix (« MARTIN (GIRONDE) »)
   removed. A key two people share is dropped, never guessed between. Only
   rows of the member's own chamber count: a deputy elected senator is filed
   under `senateur` by the HATVP while the Assemblée may still list them.
3. **Former members** stay in the list as « Ancien député » / « Ancien
   sénateur » while their last declarations are processed (mostly the end of
   mandate asset declaration), with no `id_origine`: they match by name. Their
   declaration of interests is no longer online. Those who left earlier are
   not in the list at all.
4. **`En cours`** rows have no date and no file: 192 senators, most elected or
   re-elected in September 2026, have nothing published yet.
5. **A lone line is not a list** in the parsed XML: the line path is forced to
   an array. An empty section is `<items/>`, or has no `<items>` at all.
6. **`[Données non publiées]`** stands in for withheld values, inside
   otherwise filled fields: removed, and a value left empty becomes `null`.
7. A `diam` restates the whole declaration (its `declarationModificative`
   says `false` all the same): the latest published `dia`/`diam` by
   `date_depot` is the one summarised; the kind comes from the list.
8. « Néant » is read from `neant`, never inferred from an empty list.
9. Non-ASCII file and page names (`echaniz-iñaki-…`) must be percent-encoded.
10. The `sendaiurl` of the Senate is an old `http://…/pages_nominatives/x.html`
    address; the page link is always built from the list's `url_dossier`.

### Datasets built (2026-10-06, full run, list of 2026-10-02)

| Dataset                           | Files | Raw     | Largest file | gzip          |
| --------------------------------- | ----- | ------- | ------------ | ------------- |
| `hatvp/deputies/<deputyId>.json`  | 649   | 1.31 MB | 9.9 KB       | 404 KB in all |
| `hatvp/senators/<senatorId>.json` | 441   | 540 KB  | 7.9 KB       | —             |

- One file per deputy and senator of the datasets; those the list does not
  hold get an empty record with their chamber's HATVP link, if any.
- Deputies: 596 of 649 matched (568 by id, 28 former deputies by name), 53
  former deputies unmatched; every sitting deputy matched. Senators: 362 of
  441 matched (348 by id, 14 former senators by name), 79 former senators
  unmatched; every sitting senator matched.
- 3,702 declarations listed; 699 declarations of interests summarised (532
  deputies, 167 senators), from 699 XML files (8.2 MB, downloaded once).
- The whole run writes 3,017 dataset files, and the built site 4,371
  with 1,235 prerendered documents, under the 15,000 limit.

## Assemblée nationale — what ingestion found

### Measured (2026-10-01, full run on the real dumps)

| Dataset                          | Files | Raw     | Largest file | gzip               |
| -------------------------------- | ----- | ------- | ------------ | ------------------ |
| `assembly/deputies.json`         | 1     | 299 KB  | —            | 36 KB              |
| `assembly/groups.json`           | 1     | 2 KB    | —            | —                  |
| `assembly/scrutins.json` (index) | 1     | 2.9 MB  | —            | 190 KB             |
| `assembly/scrutins/<block>.json` | 85    | 116 MB  | 2.5 MB       | 50 KB for block 50 |
| `assembly/deputies/<id>.json`    | 649   | 126 MB  | 873 KB       | 28 KB              |
| `assembly/groups/<id>.json`      | 14    | 11.5 MB | 970 KB       | 52 KB              |
| `meta.json`                      | 1     | 1 KB    | —            | —                  |

- **738 files**, 246 MB raw (820 with the "find my deputy" datasets of step 07 and the group records); the run fails above `MAX_PUBLISHED_FILES`
  (15,000).
- 8,434 scrutins, 649 deputies (577 sitting, 72 who left), 14 groups.
- Run time: ~20 s with downloads (40 MB of zips), ~8 s rebuilding from the
  cache (`--force`), under 1 s when nothing changed.
- 371 ballots are listed under another group than the deputy's mandates give
  for that day, all on the first days after a deputy arrives or returns from
  the government: `groupPosition` follows the group the ballot is listed under.

#### Skip mechanism

Each zip is fetched with `If-None-Match` / `If-Modified-Since` against
`.cache/open-data/<file>.validators.json`. When no source changed and
`.data/meta.json` exists, the run logs `{"event":"sources_unchanged"}`, writes
nothing and exits 0. Under GitHub Actions it also appends `changed=true|false`
to `$GITHUB_OUTPUT`, so later steps use
`if: steps.<ingest step id>.outputs.changed == 'true'`. `pnpm ingest --force`
or `INGEST_FORCE=true` rebuilds anyway. `refresh.yml` caches `.data` under a
hash of `apps/ingest/src` and `packages/protocol/src`: a push that changes how
datasets are shaped restores none, so the run rebuilds them from the cached
zips instead of deploying pages whose datasets were never written. A failure exits 1 with
`{"event":"ingest_failed", "code": …}` on stderr.

A new version replaces the cached copy only once its source's `validate`
accepts it (`infrastructure/raw-file-validators.ts`): a zip of JSON files must
list one, a dump must hold every table the ingest reads, a text file must
decode and not be blank. A refused download leaves the cached zip and its
validators untouched, so the source counts as unchanged, the next run asks for
it again, and the run goes on with the last good copy, logging
`{"event":"download_rejected", "source": …, "code": …, "issues": …, "path": …,
"keptCopyAgeHours": …}` and, under GitHub Actions, a warning on the run. With
no cached copy, the refusal fails the run.

#### Traps found in the data

- **AMO10 keeps only running mandates**: a sitting deputy's past groups are in
  AMO30 alone, so AMO30 wins for an actor in both (AMO30 holds all 649).
- **`PO0` placeholder group** in 14 scrutins (all groups of scrutins 489–501,
  RN alone in 1302 and 6256): resolved to the group every listed voter belonged
  to that day; a `PO0` group with no voter and no vote is left out.
- **A stale replica** sometimes answers with the previous night's zip under
  another ETag: a download whose `Last-Modified` is not later than the cached
  one is ignored.
- **`positionMajoritaire` is unreliable, so it is not read.** It is `pour`
  for a group none of whose members voted (~9,000 times), and on 2026-10-02
  3,043 of 92,193 group positions contradicted the group's own counts —
  in 40 of the 95 major votes (scrutin 8280: RN published `pour` with 12 for
  and 106 against; scrutin 10: Écologistes `abstention` with 18 for, 0
  against). No shift between scrutins nor any single member's vote explains
  it, and the Assemblée's own scrutin pages show no group position at all.
- GP mandates repeat per role and split at renewals: same-group mandates that
  overlap or follow each other the next day are folded into one spell.
- A minister back in the chamber gets a second seat mandate whose `dateDebut`
  is election day: the seat starts at `mandature.datePriseFonction`.
- **Every seat period is present.** AMO30 holds every seat and group mandate
  AMO10 has; 29 deputies have two seat periods (back from the government,
  re-elected after an annulment). The run logs `ballotsOutsideMandates`:
  **0** on 2026-10-01, before and after the fixes below. The deputy who looked
  incomplete (PA793214, 921 ballots, one mandate from 2025-11-13) is a
  substitute whose ballots all date from 2025-11-17 on.
- **The wait for groups is not a group.** Groups were declared on
  2024-07-18; until then the Assemblée lists every deputy as non-attached
  (`PO840056`). A non-attached spell that ends by `GROUPS_FORMED_BY`
  (2024-07-31) and is followed by a group is dropped (570 deputies); a
  deputy who stayed non-attached keeps it. `deputies.json` went from 299 KB
  to 264 KB. One-day non-attached spells later in the legislature (a
  deputy arriving, then joining a group the next day) are kept.
- **A group's position is computed from its members' votes.**
  `groupPosition` and `majorityPosition` are the most frequent of for,
  against and abstention among the members who voted; `null` on a tie
  (~1,900 times, mostly small groups) or when none voted. On a motion of
  censure only votes for are recorded, so a group is `for` as soon as one
  member votes it; pages count motions voted by more than half the members.
- `assembly/highlights.json` (latest 10 solemn votes and 5 motions of
  censure) spares the "Qui vote comme vous" page the 2.9 MB index.
- "Mises au point" buckets come padded in arrays (`[null, { votant }]`), and
  `miseAuPoint.dysfonctionnement` (votes the system failed to record, 145
  scrutins) is published as corrections too. 932 corrections come from
  deputies with no recorded ballot: they appear in the scrutin's corrections
  but not in the deputy's record.

## Assemblée nationale — 15th and 16th legislatures

Verified on 2026-12-22 by downloading both dumps, and ingested since that day
for the presidential candidates' own votes before July 2024 (step 14):
`assembly/closed-legislatures/<deputy id>.json`, 8 files, 2.3 MB, the largest
434 KB.

Licence Ouverte / Open Licence, as for the 17th: both archive pages carry it
(`https://data.assemblee-nationale.fr/archives-16e/votes`,
`https://data.assemblee-nationale.fr/archives-anterieures/archives-15e/scrutins`).

| Legislature | Path under `…/static/openData/repository/` | Zip     | Unzipped | Scrutins                                       | Last-Modified |
| ----------- | ------------------------------------------ | ------- | -------- | ---------------------------------------------- | ------------- |
| 16th        | `16/loi/scrutins/Scrutins.json.zip`        | 10.1 MB | 68.4 MB  | 4,105, from 2022-07-11 to 2024-06-07, no gap   | 2024-06-28    |
| 15th        | `15/loi/scrutins/Scrutins_XV.json.zip`     | 9.2 MB  | 57.1 MB  | 4,417, from 2017-07-04 to 2022-02-24, two gaps | 2022-06-09    |

- One JSON per scrutin, `json/VTANR5L<legislature>V<n>.json`, as in the 17th.
  Both zips send `ETag` and `Last-Modified` and have not changed since the
  legislature closed: they are sources like the others, asked for each night
  with their validators and answered 304.
- Types: 4,034 `SPO`, 37 `SPS`, 34 `MOC` in the 16th; 4,288 `SPO`, 124 `SPS`,
  5 `MOC` in the 15th.
- **A person keeps one identifier.** Marine Le Pen is `PA720614` in the three
  legislatures (411 ballots in the 15th, 558 in the 16th); Jean-Luc Mélenchon
  is `PA2150` (1,016 ballots in the 15th, none after).
- **No other file is needed.** The 17th legislature's AMO30, already read
  every night, holds every actor of both dumps (651 and 617 deputies), every
  group (17 and 12, with name, dates and colour; four short-lived groups of
  the 15th have no colour) and every `mandatRef`.
- **The official page exists for both**:
  `https://www.assemblee-nationale.fr/dyn/<legislature>/scrutins/<number>`,
  the address `official-urls.ts` already builds.

### How a ballot reads

- Absence: a deputy who did not vote is in no list, as in the 17th. The
  median scrutin lists 117 deputies in the 16th and 82 in the 15th.
- Delegation: `parDelegation: "true"` on the ballot, 51,737 of 598,920
  ballots in the 16th and 52,110 of 464,664 in the 15th.
- Non-voters carry `causePositionVote`: `PSE` chairing the sitting, `PAN`
  President of the Assemblée, `MG` member of the government.
- Correction: `miseAuPoint`, same lists as the 17th, in 935 scrutins of the
  16th and 1,231 of the 15th. `dysfonctionnement` holds a deputy in 7 lists
  of the 16th and 8 of the 15th.

### Traps

- **Three differences from the 17th legislature's files**, which
  `raw-scrutin.ts` reads since 2026-12-22 (before, it accepted 0 of 8,523):
  `objet` has no `dossierLegislatif` (a vote names no legislative file, only
  `titre` and `objet.libelle`); a non-voter has no `parDelegation` key;
  `miseAuPoint` is `null` when nobody declared anything (3,170 and 3,186
  scrutins).
- **The 16th's zip is named like the 17th's**, `Scrutins.json.zip`, and the
  download cache names a file after the last segment of its URL. Cached in
  the same folder, the 16th's source read the 17th's validators and zip: each
  closed legislature has its folder, `.cache/open-data/legislature-<n>/`.
- The traps of the 17th hold: every value a string, an empty list `null`, a
  list of one voter a bare object (14,982 and 18,791 times), mises au point
  padded in arrays. No `PO0` group.
- **Spring 2020: a ballot is not a presence.** Scrutins 2733 to 2762 of the
  15th (2020-03-19 to 2020-06-18), all solemn, list 516 to 576 deputies each
  and none by delegation: each group's president carried the votes of the
  whole group, a deputy voting otherwise only by saying so beforehand
  (Conférence des présidents,
  `https://www2.assemblee-nationale.fr/15/la-conference-des-presidents/releve-de-conclusions/reunion-du-mardi-17-mars-2020`).
- **October 2020 to June 2021: a third of the ballots are delegated** (29 to
  42 % each month, 14 % at most in any other month of either legislature).
  366 of Jean-Luc Mélenchon's 1,016 ballots are by delegation. The rule
  behind it was not looked up.
- **The Congress vote is in the 16th's zip**: `json/VTCGR5L16V1.json`
  (2024-03-04, abortion in the Constitution, type `SSG`) has number 1 like
  `VTANR5L16V1`, lists senators under Senate groups, and names its lists
  `pour`, `contre`, `abstention`, `nonVotant`. No official page was found for
  it under `/dyn/16/scrutins/`. It is not read (step 14, decision 8).
- Scrutins 3781 and 3782 of the 15th are in neither the zip nor the site
  (`/dyn/15/scrutins/3781` answers 404).
- The 15th's last scrutin is of 2022-02-24: the session stopped for the
  presidential election, the legislature ended on 2022-06-21.

### What ingestion found

Ballots of the people listed in `presidential-candidate-deputies.ts`
(`packages/protocol/src/assembly/`), measured
on 2026-12-22. None falls outside the person's seat periods, which AMO30
gives; the 30 ballots by group presidents are all solemn and none is by
delegation.

| Person                | Id         | 15th: ballots, delegated, by group presidents | 16th: ballots, delegated |
| --------------------- | ---------- | --------------------------------------------- | ------------------------ |
| Gabriel Attal         | `PA722190` | 268, 3, 0 (seat left on 2018-11-16)           | 1, 0 (one month)         |
| Delphine Batho        | `PA335999` | 491, 76, 24                                   | 532, 11                  |
| Olivier Becht         | `PA642935` | 553, 74, 30                                   | 25, 2 (two seat periods) |
| Nicolas Dupont-Aignan | `PA1206`   | 328, 39, 27                                   | 185, 9                   |
| Jean Lassalle         | `PA1838`   | 415, 34, 29                                   | did not sit              |
| Marine Le Pen         | `PA720614` | 411, 44, 30                                   | 558, 23                  |
| Jean-Luc Mélenchon    | `PA2150`   | 1,016, 366, 30                                | did not sit              |
| Fabien Roussel        | `PA720692` | 651, 259, 29                                  | 237, 21                  |

The 16th legislature's seats end on 2024-06-09, the day of the dissolution.

### Seen, not examined

The 14th legislature has its dump too
(`14/loi/scrutins/Scrutins_XIV.json.zip`, 0.7 MB, one JSON of 10.3 MB): 1,354
scrutins from 2012-07-03 to 2016-11-24, so not the legislature's last months,
with nominal lists in another shape (`pour`, `contre`, no `parDelegation`).

## European Parliament — roll-call votes

Verified on 2026-12-22 on downloaded samples, and ingested since that day for
the candidates who sat there (step 14): _How it is read_ and _What ingestion
found_, below, say what the whole files taught.

**Kept: the Parliament's own files, for every term.** HowTheyVote.eu and
Parltrack are both under the Open Database License: a dataset derived from
either would have to be published under it. Neither holds a vote the
Parliament lacks.

| Term | Dates              | The Parliament publishes | Roll-call votes     | HowTheyVote.eu | Parltrack                       |
| ---- | ------------------ | ------------------------ | ------------------- | -------------- | ------------------------------- |
| 10th | from 2024-07-16    | API, XML                 | 7,092 to 2026-12-17 | 7,091          | 4,245, stops on 2026-03-26      |
| 9th  | 2019-07 to 2024-07 | API, XML                 | 19,274              | 19,277         | 18,854                          |
| 8th  | 2014-07 to 2019-07 | XML                      | 10,281              | none           | 11,316 rows, ≈ 1,040 duplicates |
| 7th  | 2009-07 to 2014-07 | XML                      | 7,017               | none           | 4,371 (59 of 188 sitting days)  |
| 6th  | 2004-07 to 2009-07 | PDF and DOC only         | ≈ 6,344             | none           | 5,862 (18 sitting days missing) |

The 6th total is partly counted: the 18 PDFs Parltrack lacks added to
Parltrack's count.

### Where

- **9th and 10th terms — the Open Data API.**
  `https://data.europarl.europa.eu/api/v2/meetings/MTG-PL-<yyyy-mm-dd>/decisions?format=application%2Fld%2Bjson`,
  one JSON-LD per sitting (1.2 MB for 2019-11-28, 96 votes); the sittings of
  a year are at `/meetings?year=<yyyy>`. 277 MB for the 9th term, 192 MB for
  the 10th so far, vote results included: 407 sittings, 39 of them without
  a decision. CC BY 4.0
  (`https://data.europarl.europa.eu/en/developer-corner/opendata-api`). At
  most 500 requests in 5 minutes per end point; `robots.txt` asks for two
  seconds between requests. No `ETag`, and `If-Modified-Since` is ignored.
  404 for any sitting before July 2019, and for a sitting day without a
  vote; `/vote-results` answers 204 for such a day, and `/meetings?year=`
  204 before 2014. A file takes the server 6 to 8 seconds.
- **7th and 8th terms — XML, one file per sitting day.**
  `https://www.europarl.europa.eu/RegData/seance_pleniere/proces_verbal/<yyyy>/<mm-dd>/liste_presence/P<term>_PV(<yyyy>)<mm-dd>(RCV)_XC.xml`
  (5.2 MB for 2010-10-20, 97 votes). 188 days in the 7th term, 230 in the
  8th, 344 MB and 462 MB. `ETag`, `Last-Modified`, 304 on a conditional
  GET. Nothing lists the sitting days before 2014: they were found by asking
  for each weekday, and are kept in `roll-call-file-days.ts`.
- **The file server filters on the client's name.** It answers 403 to Node's
  `fetch` and to a client that names itself, 200 to curl. The files are
  downloaded with curl under its own name (`curl-download.ts`), never under
  a borrowed one.
- **6th term — no XML.** The same folder holds
  `P6_PV(<yyyy>)<mm-dd>(RCV)_XC.pdf` (468 KB for 2005-12-13) and `.doc`, on
  208 days.
- **Licence of the RegData files**: the site's notice
  (`https://www.europarl.europa.eu/legal-notice/en/`) authorises reuse,
  commercial or not, "provided that the entire item is reproduced and the
  source is acknowledged" (« © European Union, <year> – Source: European
  Parliament »). How "the entire item" applies to the votes of a few members
  taken out of a file was not settled.
- **A script cannot read `/doceo/`**:
  `https://www.europarl.europa.eu/doceo/document/PV-9-2023-01-17-RCV_FR.xml`
  answers 202 with a bot challenge. The member pages (`/meps/`) answer 403.

### How a vote reads

- A vote keeps one number in every source: `notation_votingId` in the API,
  `Identifier` in the XML (75494, 203350), which the files from June 2017
  drop. What every file has is the vote's rank in its day's roll-call list,
  the number it bears in the day's PDF: the end of
  `recorded_in_a_realization_of` in the API
  (`PV-9-2019-11-28-RCV-ITM-035`), the position in the XML (its `Number`
  from June 2017).
- API: `had_voter_favor`, `had_voter_against`, `had_voter_abstention` list
  `person/<id>`; `number_of_votes_*` the totals; `decision_method` how it
  was taken. Only a decision that names voters is a roll call (24 of the 98
  decisions of 2026-11-26; 58 are `VOTE_HAND`).
- XML: `<RollCallVote.Result Date Identifier>`, its
  `<RollCallVote.Description.Text>`, then `<Result.For>`, `<Result.Against>`
  and `<Result.Abstention>`, each a list per group of
  `<PoliticalGroup.Member.Name MepId>`.
- **A member has two numbers.** The API uses the public one, the number of
  `europarl.europa.eu/meps/<id>`: Raphaël Glucksmann 197694. The XML of the
  7th and 8th terms carries only an internal `MepId`: Marine Le Pen 5332
  (public 28210), Jean-Luc Mélenchon 5916 (96742), Florian Philippot 6474
  (110977), each the same in 2010 and 2016. No published table maps one to
  the other; these three were checked against Parltrack on the 171 votes of
  2010-10-20 and 2016-12-14, without a difference. The PDFs of the 6th term
  have names only.
- French: the vote's own label is terse (« Rapport Gräßle/Rivellini
  A7-0263/2010 - Résolution législative »). The text voted has a readable
  French title in `/meetings/<sitting>/vote-results`, from 2004 on (« Accord
  de partenariat et de coopération CE/Ouzbékistan et commerce bilatéral de
  textiles (résolution) »). The XML joins them by `DlvId` =
  `notation_dlvId` in the 9th and 10th terms (96 of 96, 67 of 67 on two
  days), by document number before (74 of 74 on 2016-12-14, 64 of 97 on
  2010-10-20, the misses being budget amendments). The API's decisions name
  their vote result (`inverse_consists_of`) in the 10th term, all 7,092
  roll calls, and for 1,767 of the 9th's 19,274; the others are joined by
  the document their label cites.
- **No page per vote** was found on the Parliament's site: a vote links to
  its sitting day's PDF, numbered by vote, the XML's address ending in
  `.pdf`: `P7_PV(2010)10-20(RCV)_XC.pdf` until the sitting of 2023-09-14,
  `P10_PV(2026)11-26(RCV)_FR.pdf` from that of 2023-10-02, in the middle of
  the 9th term (the other ending answers 404 on either side).

### Traps

- **Jean-Marie Le Pen votes in the same files** (`MepId` 1529, 90 of the 97
  votes of 2010-10-20): match the number, never the surname.
- The XML of 2010 writes its dates year, day, month: `2010-20-10 12:15:10`.
- **Absence**: a member who did not vote is in no list. Nothing says absent,
  excused or present.
- **A roll call is the exception.** A show of hands is the rule (Rule 194 of
  the Rules of Procedure, July 2024 edition); names are recorded when a group
  or enough members ask (Rule 197) and on the single or final vote on a
  report (Rule 195). A member with no line on a text may have voted it by
  show of hands.
- **Corrections** are published apart and never change the result:
  `had_voter_intended_*` in the API, `<Intentions>` in the XML from 2019. One
  can come from a member who did not vote (vote 110244).
- **No delegation**: "Members shall cast their votes individually and in
  person" (Rule 193). A proxy vote around childbirth was backed by the
  Parliament on 2026-11-12 and is not in force (read in a search result
  only).
- The 89 files from 2017-06-01 on have another shape: `<Member.Name
  MepId>`, a `Number` in place of the `Identifier`, and corrections by name
  only.
- **A past sitting is published again**: the file of 2026-11-26 changed on
  2026-12-21, the API's sitting of 2026-03-26 on 2026-11-04. The running
  term needs its last weeks read again every night and the whole term now
  and then; a closed term is read once.
- The roll calls of 2026-12-17 were out the same evening, their French file
  the next afternoon.
- **Nine sittings label their votes in every language but French** (802
  roll calls: 2021-06-07, 2021-10-06, 2021-12-15, 2022-02-16, 2022-05-05,
  2023-05-10, 2024-02-08, 2024-03-12, 2024-04-10): the English label is kept
  and the ballot says so (`titleLanguage`).
- **Two answers of the API to one request differ byte for byte.** A list is
  written as a set, in an order that changes each time: the decisions of a
  vote result (`consists_of`), the members present at a sitting
  (`had_participant_person`). Asked for again minutes later, 12 vote
  results and the list of 2026 came back with other bytes and the same
  content; a comparison of bytes would rebuild and deploy the site every
  night.
- **One answer is also written in more than one shape.** A member's file
  asked for the next morning had a list of one as the value alone
  (`hasEmail`) and an empty list left out or written (`contactPoint`, in
  44 of 46 memberships), nothing else being different: two of the four
  files, and the site deployed for it. The comparison takes these shapes as
  one. The readers do not: every list they take came as a list in the 680
  files of sittings read, and one that came as a value alone would be
  refused, its cached copy kept.
- **The list of a year's sittings does not write its dates one way**: plain
  `activity_date` from 2020, an object under `eli-dl:activity_date` in the
  list of 2019. A reader that wants the first reads 2019 as a year without a
  sitting, silently; the day is taken from `activity_id`
  (`MTG-PL-2019-07-02`), which every year has.
- **Two files are dated the day before the one they are of** (2018-01-18 and
  2018-05-03: `Sitting.Date` and each vote's `Date` say the 17th and the
  2nd), while the time printed in each label is of the day in the address.
  `raw-roll-call-file.ts` names them; any other file dated otherwise than
  its address fails the freeze.
- The label of a vote of June 2017 on ends with the time it was taken
  (`… - Am 12 13/12/2017 13:06:38.000`), which is cut off.
- **The API's vote results do not list every text voted.** Of the 9th
  term's 3,432 entries, 69 have no French title and 2 have a list of them
  (several texts under one entry: left out), and a sitting of the
  remote-voting months of 2020 and 2021 lists six texts for a hundred roll
  calls. A vote whose text is not found has no `subject`, never another
  text's.
- In the XML a vote's label mixes text and links: `fast-xml-parser` loses
  their order, and its `stopNodes` do not hold on a tag name with dots. The
  labels are cut out of the raw text, in file order, and counted against the
  votes.

### How it is read

- **The terms that ended are read once, by hand**
  (`pnpm european-parliament:freeze`,
  `docs/operations/freezing-the-european-parliament.md`), and the listed
  members' ballots are committed as `closed-term-ballots.json.gz`: 1.1 GB
  and three hours of requests that a lost CI cache would otherwise start
  again. The file sits under `apps/ingest/src/` so that the datasets' cache
  key changes with it, and names the members and terms it was read for:
  `pnpm ingest` refuses it when its own list differs.
- **The running term is read every night**, without a state of its own: a
  sitting is asked for when it was never cached, when it is 42 days old or
  less, and otherwise on the days its age is a multiple of 28. About thirty
  requests a night, two seconds apart, and the whole term every four weeks.
  The API sends the whole file each time; its content tells whether it
  changed, each list taken as a set, a list of one as its item and an empty
  list as no key (`linked-data-content.ts`).
- **The Parliament not answering never fails a run**: the cached copies
  stand in and the rest is not asked for that night. A new file that does
  not read is reported and left out. Only the first run, with no copy of
  the members' files, needs the API.
- **A file checks itself.** A listed member's internal number printed
  beside another family name, a file dated another day than the one asked
  for, a vote out of rank, a ballot on a day the member's own file gives no
  seat for: each fails the freeze or the run.
- **Not carried**: the political group a member voted in, a vote's outcome
  (absent from the XML and from the 9th term's API), the Parliament's own
  vote number (absent from the XML of June 2017 on), a correction by a
  member who did not vote, and every correction before July 2019 (by name
  only, or not published).

### What ingestion found

The members listed in `presidential-candidate-members.ts`
(`packages/protocol/src/european-parliament/`), frozen and
ingested on 2026-12-22: ballots, out of the term's roll-call votes. No ballot
falls outside a seat period, which the member's own file gives
(`/meps/<id>`), and no listed number is printed beside another name in the
418 XML files.

| Member             | Number | 7th, of 7,017 | 8th, of 10,281               | 9th, of 19,274 | 10th, of 7,092 to 2026-12-17 |
| ------------------ | ------ | ------------- | ---------------------------- | -------------- | ---------------------------- |
| Marine Le Pen      | 28210  | 4,684         | 4,151 (seat left 2017-06-18) | did not sit    | did not sit                  |
| Jean-Luc Mélenchon | 96742  | 4,969         | 4,424 (seat left 2017-06-18) | did not sit    | did not sit                  |
| Florian Philippot  | 110977 | did not sit   | 7,621                        | did not sit    | did not sit                  |
| Raphaël Glucksmann | 197694 | did not sit   | did not sit                  | 18,559         | 5,702                        |

- Marine Le Pen's record names her 6th term (2004-07-20 to 2009-07-13) as
  not read. The first roll call of the 7th term is of 2009-09-15.
- **A ballot has the French title of its text** for 97 % of the 7th and 8th
  terms (25,119 of 25,849 ballots), 80 % of the 9th (14,865 of 18,559) and
  every ballot of the 10th. The others have the vote's own label only.
- 749 of Raphaël Glucksmann's ballots have an English label. 53 bear a
  correction (39 in the 9th term, 14 in the 10th).
- Four files, 12.4 MB: 6.3 MB for Raphaël Glucksmann, about 2 MB for each
  of the others. `closed-term-ballots.json.gz` weighs 0.8 MB.

### The 6th term (2004–2009) is not read

Marine Le Pen's first term exists as PDF only. Of three ways, the third is
taken (step 14, decision 7):

1. Read the PDFs. A trial over 12 days and 463 votes found every vote and
   461 of her positions; the pages have three layouts and names only. Each
   side of a vote prints its total, which a parser can check itself against.
2. Take Parltrack's dump (`https://parltrack.org/dumps`,
   `ep_votes.json.zst`, 11 MB, 651 MB unzipped): Open Database License, 482
   votes of 18 days missing, no update since March 2026, and a `robots.txt`
   that bars AI crawlers by name.
3. Start her record in July 2009 and say so on the page.

### Set aside

- **HowTheyVote.eu** (`https://github.com/HowTheyVote/data/releases`): Open
  Database License (`https://howtheyvote.eu/data`), from 2019-07-15 only,
  titles in English, no corrections, a weekly export. It has a page per vote
  (`https://howtheyvote.eu/votes/<number>`).
- **Parltrack**: above; its 7th term holds 59 sitting days of 188.
- **The members present at each sitting** are in the year's list of
  sittings (`had_participant_person`): seen, not read. A register of
  presence would feed the participation figure the step refuses (step 14,
  decision 10).
- The VoteWatch Europe dataset (2004–2022) at the European University
  Institute answers 403 to a script: neither licence nor content was read.
