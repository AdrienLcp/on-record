# 2027 French presidential election — candidates and their parliamentary seats

State of research: 22 December 2026. No official list exists before the
Conseil constitutionnel publishes it; the dates are in `calendar.md`.

## How this was built, and how far to trust it

- **Field (A), declared or nominated**: the fr.wikipedia candidature page above (30 names) cross-checked with
  franceinfo's portrait list "37 candidats déjà déclarés", dated 18/12/2026
  (https://www.franceinfo.fr/elections/presidentielle/portraits-qui-sont-les-candidats-declares-a-l-election-presidentielle-de-2027_8208032.html, fetched)
  and LCP's list updated 3/12/2026 (https://lcp.fr/actualites/presidentielle-2027-la-liste-des-candidats-declares-et-potentiels-444932, fetched).
- **Field (B), tested in first-round polls of November–December 2026**: wikitext of
  https://fr.wikipedia.org/wiki/Liste_de_sondages_sur_l%27%C3%A9lection_pr%C3%A9sidentielle_fran%C3%A7aise_de_2027
  (sections "Décembre 2026" and "Octobre-novembre 2026", 23 polls). Its rows link to the notices filed with the
  Commission des sondages, e.g. Harris 15–17 Dec
  https://www.commission-des-sondages.fr/files/notices/2026/decembre/10442-pres-iv-toluna-harris-interactive-20-decembre.pdf
  and Ifop 14–16 Dec https://www.commission-des-sondages.fr/files/notices/2026/decembre/10434-pres-iv-ifop-16-decembre.pdf.
  **The PDF notices themselves were not opened**: the list of tested names is secondary (Wikipedia's transcription).
  Names tested: columns Arthaud, Mélenchon, Roussel, Tondelier, Glucksmann, Attal, Philippe, Villepin, Retailleau,
  Lisnard, Dupont-Aignan, Le Pen, Zemmour, Riner; "others" cells Polony (Nov + Dec), Hollande (Elabe 10–11 Dec),
  Ruffin (until his withdrawal), Bouamrane (Ifop 27–30 Nov, OpinionWay Nov), Asselineau (Cluster17 9–10 and 24–26 Nov),
  Lagarde (Cluster17 9–10 Nov).
- **Mandates**: every date below is quoted from the official page, fetched on 22/12/2026.
  - Assemblée nationale: `https://www.assemblee-nationale.fr/dyn/deputes/PA…/fonctions` (current mandate) and
    `…/fonctions?archive=oui` (past mandates). Fetchable. The profile itself is `https://www.assemblee-nationale.fr/dyn/deputes/PA…`.
    Quirk: on these pages "Élu le" is sometimes the opening day of the legislature, not polling day
    (e.g. "Réélu le 12 juin 1997 - Mandat du 1er juin 1997"). Use "Mandat du … au …" as the mandate dates.
    For 2024 the page shows "Début de mandat le 1er juillet 2024" for first-round winners and "le 8 juillet 2024" for second-round winners.
  - Sénat: `https://www.senat.fr/senateur/<slug>.html`. Fetchable.
  - European Parliament: `https://www.europarl.europa.eu/meps/fr/<id>` **refuses automated fetches (HTTP 403)**.
    Dates were taken instead from the Parliament's own open-data API,
    `https://data.europarl.europa.eu/api/v2/meps/<id>?format=application%2Fld%2Bjson` (official, not secondary).
  - Identifiers (PA id, senat.fr slug, MEP id) were looked up on Wikidata (P4123, P1808, P1186), then each was confirmed by
    opening the official page and reading the name on it.
- **"Never sat in a parliament"** rests on: no AN / Sénat / MEP identifier on Wikidata, no parliamentary office in the
  Wikidata "position held" list, and nothing in the press portraits. It is an absence check, not a positive official statement.
- **Declarations**: lemonde.fr, liberation.fr, lefigaro.fr, rtl.fr, bfmtv.com, huffingtonpost.fr, ouest-france.fr,
  francetvinfo.fr and tf1info.fr refuse the fetch tool. Where a date is backed only by such a URL it is marked
  _(not fetched)_; the URL comes from the Wikipedia reference list. franceinfo.fr, lcp.fr, publicsenat.fr, france24.com and euronews.com were readable.
- Each fetched page was read through a summarising model that quoted the lines; a transcription slip on a date is possible.
  Before publishing a mandate date, re-open the official URL given next to it.

## Summary table

"Seat today" = a seat held on 22/12/2026 in the 17th legislature of the Assemblée nationale (AN), the Sénat, or the 10th European Parliament (EP).

### 1. Declared or nominated, and tested in the Nov–Dec 2026 polls

| Person                | Party                              | Status                                                                                            | AN legislatures                                      | Sénat                         | European Parliament              | Seat today                   |
| --------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ----------------------------- | -------------------------------- | ---------------------------- |
| Marine Le Pen         | RN                                 | Declared 7 Jul 2026. Eligible after the appeal ruling of 7 Jul 2026; cassation hearing 4 Mar 2027 | 15th, 16th, 17th (PA720614)                          | —                             | 6th, 7th, 8th: 2004–2017 (28210) | **AN** (Pas-de-Calais 11th)  |
| Jean-Luc Mélenchon    | LFI                                | Declared 3 May 2026                                                                               | 15th (PA2150)                                        | 1986–2000, 2004–2010 (86039K) | 7th, 8th: 2009–2017 (96742)      | none                         |
| Raphaël Glucksmann    | Place publique (PS-backed)         | Nominated: won the PS primary 11 Oct 2026                                                         | —                                                    | —                             | 9th, 10th: 2019– (197694)        | **EP**                       |
| David Lisnard         | Nouvelle Énergie                   | Declared 31 Mar 2026                                                                              | never                                                | never                         | never                            | none                         |
| Édouard Philippe      | Horizons                           | Declared 3 Sep 2024                                                                               | 13th (Mar–Jun 2012), 14th (PA345619)                 | —                             | —                                | none                         |
| Gabriel Attal         | Renaissance                        | Declared 22 May 2026                                                                              | 15th (2017–18), 16th (Jun–Jul 2022), 17th (PA722190) | —                             | —                                | **AN** (Hauts-de-Seine 10th) |
| Bruno Retailleau      | LR                                 | Nominated by LR members 19 Apr 2026                                                               | 10th (1994–97) (PA2538)                              | 2004–2024, 2025– (04033B)     | —                                | **Sénat** (Vendée)           |
| Fabien Roussel        | PCF                                | Nominated by PCF members 6 Sep 2026                                                               | 15th, 16th (PA720692)                                | —                             | —                                | none                         |
| Éric Zemmour          | Reconquête                         | Declared 17 Sep 2026                                                                              | never                                                | never                         | never                            | none                         |
| Dominique de Villepin | La France humaniste                | Declared 20 Nov 2026                                                                              | never                                                | never                         | never                            | none                         |
| Nicolas Dupont-Aignan | Debout la France                   | Declared 8 Mar 2025, made official 19 Sep 2026                                                    | 11th–16th: 1997–2024 (PA1206)                        | —                             | —                                | none                         |
| Nathalie Arthaud      | Lutte ouvrière                     | Declared 8 Dec 2025                                                                               | never                                                | never                         | never                            | none                         |
| Teddy Riner           | no party                           | Declared 9 Nov 2026                                                                               | never                                                | never                         | never                            | none                         |
| Natacha Polony        | no party ("Nous sommes la France") | Declared 14 Oct 2026                                                                              | never                                                | never                         | never                            | none                         |
| François Asselineau   | UPR                                | Declared (intent since 2023; date not verified)                                                   | never                                                | never                         | never                            | none                         |

### 2. Declared, not tested in the Nov–Dec 2026 polls

| Person                 | Party                   | Status                                                       | AN legislatures                                        | Sénat      | European Parliament     | Seat today               |
| ---------------------- | ----------------------- | ------------------------------------------------------------ | ------------------------------------------------------ | ---------- | ----------------------- | ------------------------ |
| Delphine Batho         | Génération écologie     | Declared 25 Nov 2025                                         | 13th, 14th (two spells), 15th, 16th, 17th (PA335999)   | —          | —                       | **AN** (Deux-Sèvres 2nd) |
| Olivier Becht          | centre, app. EPR        | Declared 24 Sep 2026                                         | 15th, 16th (two spells), 17th (PA642935)               | —          | —                       | **AN** (Haut-Rhin 5th)   |
| Xavier Bertrand        | Nous France / LR        | Says "je le serai" (27 Aug 2026); formal declaration pending | 12th, 13th (three spells), 14th to Jan 2016 (PA267080) | —          | —                       | none                     |
| Florian Philippot      | Les Patriotes           | Declared 9 May 2026                                          | —                                                      | —          | 8th: 2014–2019 (110977) | none                     |
| Jean Lassalle          | Résistons               | Declared per franceinfo and LCP (Wikipedia: "pressenti")     | 12th–15th: 2002–2022 (PA1838)                          | —          | —                       | none                     |
| Gilles Platret         | divers droite           | Declared 8 Oct 2026                                          | never                                                  | never      | never                   | none                     |
| Anasse Kazib           | Révolution permanente   | Declared 1 Jun 2026                                          | never                                                  | never      | never                   | none                     |
| Selma Labib            | NPA-Révolutionnaires    | Nominated by party 17 Jun 2026                               | never                                                  | never      | never                   | none                     |
| Mira Markovic          | Parti animaliste        | Declared 2 Oct 2026                                          | never                                                  | never      | never                   | none                     |
| Antoine Mikolajczak    | Équinoxe                | Nominated by party (27 Jun 2026 or April: sources differ)    | never                                                  | never      | never                   | none                     |
| Francis Lalanne        | "Front antirépublicain" | Declared 18–19 Aug 2026                                      | never                                                  | never      | never                   | none                     |
| Sylvain Durif          | Elvita                  | Declared 23 Aug 2026                                         | never                                                  | never      | never                   | none                     |
| Pierre Legrand         | Citoyens souverains     | Declared 17 Jul 2026                                         | never                                                  | never      | never                   | none                     |
| Benoît Mathieu         | no party                | Declared 30 Mar 2026                                         | never                                                  | never      | never                   | none                     |
| Manolo Mlekuz          | Trajectoire             | Declared early 2026                                          | never                                                  | never      | never                   | none                     |
| Erwan Rohou            | MEI                     | Declared Sep 2026                                            | never                                                  | never      | never                   | none                     |
| Juan Branco            | Les Ruches              | Declared Dec 2025                                            | never                                                  | never      | never                   | none                     |
| Clara Egger            | Solution démocratique   | Declared 2026                                                | never                                                  | never      | never                   | none                     |
| Philippe Petit         | UDEM (Martinique)       | Declared (seeking sponsorships since 2023)                   | none found                                             | none found | none found              | none                     |
| Augustin Billetdoux    | no party                | Declared Sep 2025                                            | none found                                             | none found | none found              | none                     |
| Joël Chevé             | La France adulte        | Declared                                                     | none found                                             | none found | none found              | none                     |
| Christian Collovati    | no party                | Declared                                                     | none found                                             | none found | none found              | none                     |
| Jean-François Legendre | À nous maintenant       | Declared                                                     | none found                                             | none found | none found              | none                     |
| Serge Tinland          | no party                | Declared                                                     | none found                                             | none found | none found              | none                     |

### 3. Tested in the Nov–Dec 2026 polls but not a candidate today

| Person            | Party           | Status                                                                        | AN legislatures                      | Sénat | European Parliament      | Seat today           |
| ----------------- | --------------- | ----------------------------------------------------------------------------- | ------------------------------------ | ----- | ------------------------ | -------------------- |
| Marine Tondelier  | Les Écologistes | **Withdrawn 13 Dec 2026** (backs Mélenchon); still a column in December polls | never                                | never | never                    | none                 |
| François Ruffin   | Debout !        | **Withdrawn 21 Nov 2026** (no endorsement)                                    | 15th, 16th, 17th (PA722142)          | —     | —                        | **AN** (Somme 1st)   |
| Karim Bouamrane   | PS              | **Withdrawn 3 Dec 2026** (backs Glucksmann)                                   | never                                | never | never                    | none                 |
| François Hollande | PS              | **Only polled** (Elabe 10–11 Dec); says he decides late Jan / Feb 2027        | 9th, 11th, 12th, 13th, 17th (PA1654) | —     | 5th: Jul–Dec 1999 (4285) | **AN** (Corrèze 1st) |
| Christine Lagarde | none            | **Only polled** (Cluster17 9–10 Nov); not a candidate                         | never                                | never | never                    | none                 |

### 4. Declared earlier, withdrawn before the Nov–Dec polls or beaten in the PS primary

| Person               | Party         | Status                                            | AN legislatures                                    | Sénat | European Parliament             | Seat today                      |
| -------------------- | ------------- | ------------------------------------------------- | -------------------------------------------------- | ----- | ------------------------------- | ------------------------------- |
| Bernard Cazeneuve    | La Convention | Declared Jul 2026, rallied Glucksmann 18 Dec 2026 | 11th, 13th, 14th (PA785)                           | —     | —                               | none                            |
| Clémentine Autain    | L'Après       | Withdrawn 11 Jul 2026                             | 15th, 16th, 17th (PA588884)                        | —     | —                               | **AN** (Seine-Saint-Denis 11th) |
| Benjamin Lucas-Lundy | Génération.s  | Withdrawn 7 Jul 2026                              | 16th, 17th (PA795636)                              | —     | —                               | **AN** (Yvelines 8th)           |
| Lydie Massard        | UDB           | Withdrawn 9 Sep 2026                              | —                                                  | —     | 9th: Sep 2023–Jul 2024 (249285) | none                            |
| Olivier Faure        | PS            | Lost primary 11 Oct 2026                          | 14th–17th (PA609332)                               | —     | —                               | **AN** (Seine-et-Marne 11th)    |
| Ségolène Royal       | PS            | Lost primary 11 Oct 2026                          | 9th, 10th, 11th (1 month), 12th (PA2650)           | —     | —                               | none                            |
| Emmanuel Maurel      | GRS           | Lost primary 11 Oct 2026                          | 17th (PA842271)                                    | —     | 8th, 9th: 2014–2024 (24505)     | **AN** (Val-d'Oise 3rd)         |
| Jérôme Guedj         | PS            | Lost primary 11 Oct 2026                          | 13th (3 days), 14th (2012–14), 16th, 17th (PA1567) | —     | —                               | **AN** (Essonne 6th)            |

---

## Section 1 — declared or nominated, and polled in Nov–Dec 2026

### Marine Le Pen — Rassemblement national

1. **Status: declared, eligible today, with a pending cassation appeal.**
   - First instance, 31 Mar 2025: five years' ineligibility with provisional execution.
   - **Paris court of appeal, 7 Jul 2026**: guilty of embezzlement of public funds; three years' prison of which one year firm,
     servable under electronic tag; **45 months' ineligibility of which 30 suspended**, so 15 months firm, counted from
     31 Mar 2025 and therefore already served. The court wrote that "l'exécution de cette peine depuis le 31 mars 2025 a d'ores
     et déjà réparé l'atteinte à la probité".
     Source: https://www.franceinfo.fr/politique/front-national/affaire-des-assistants-fn-au-parlement-europeen/marine-le-pen-condamnee-en-appel-a-trois-ans-de-prison-dont-un-an-sous-bracelet-electronique-mais-eligible-en-2027_8097896.html (fetched).
   - She declared the same evening on TF1's 20h and announced a pourvoi en cassation:
     https://www.publicsenat.fr/actualites/politique/presidentielle-2027-le-dernier-decompte-des-candidats-deja-sur-la-ligne-de-depart (fetched);
     https://fr.euronews.com/my-europe/2026/07/07/je-suis-candidate-a-lelection-presidentielle-annonce-marine-le-pen-sur-tf1 (not fetched).
   - **Still open**: on 16 Dec 2026 the Cour de cassation refused to send her QPCs to the Conseil constitutionnel; the hearing
     of the pourvoi is set for **4 Mar 2027**, ruling expected about a month later, before the first round.
     LCP notes that, according to several specialists, a quashing would bring the first-instance five-year ineligibility back into force.
     Sources: https://lcp.fr/actualites/presidentielle-2027-la-cour-de-cassation-se-penchera-finalement-bien-sur-le-sort (fetched);
     https://fr.euronews.com/2026/12/10/le-pourvoi-en-cassation-de-marine-le-pen-devrait-se-tenir-le-4-mars-prochain (fetched).
2. **Mandates**
   - Assemblée nationale, id **PA720614**, Pas-de-Calais 11th — https://www.assemblee-nationale.fr/dyn/deputes/PA720614
     - 15th: "Élue le 18 juin 2017 - Mandat du 21 juin 2017 (élections générales) au 21 juin 2022 (Fin de législature)"
     - 16th: "Réélue le 19 juin 2022 - Mandat du 22 juin 2022 (élections générales) au 9 juin 2024 (Fin de législature)"
     - 17th: "Réélue le 30 juin 2024 - Début de mandat le 1er juillet 2024 (élections générales)" — "Mandat en cours"
     - Group president RN "du 29 juin 2022 au 9 juin 2024" and "du 19 juillet 2024 au 27 octobre 2026" (Sébastien Chenu succeeded her:
       https://lcp.fr/actualites/qui-est-sebastien-chenu-qui-va-succeder-a-marine-le-pen-a-la-presidence-du-groupe-rn-a-l, search result only).
   - European Parliament, id **28210** — https://www.europarl.europa.eu/meps/fr/28210 (403);
     API https://data.europarl.europa.eu/api/v2/meps/28210?format=application%2Fld%2Bjson
     - 6th term 2004-07-20 → 2009-07-13; 7th term 2009-07-14 → 2014-06-30; 8th term 2014-07-01 → 2017-06-18.
   - Sénat: never.
3. **Seat today**: yes, Assemblée nationale, 17th legislature. The pending pourvoi means the conviction is not final.
4. Other: president of FN/RN 2011–2021; regional councillor (Nord-Pas-de-Calais / Hauts-de-France, Île-de-France); departmental councillor of Pas-de-Calais 2021–2025 (Wikipedia, context only).

### Jean-Luc Mélenchon — La France insoumise

1. **Status: declared** on 3 May 2026, TF1 20h ("Oui, je suis candidat").
   https://lcp.fr/actualites/presidentielle-jean-luc-melenchon-officialise-sa-candidature-pour-2027-435851 and
   https://www.franceinfo.fr/politique/melenchon/jean-luc-melenchon-invite-du-20-heures-de-tf1-dimanche-doit-officialiser-sa-candidature-pour-la-presidentielle-2027_7980578.html (search results).
   Backed by Les Écologistes since 13 Dec 2026, by NPA-L'Anticapitaliste, Génération.s, L'Après.
2. **Mandates**
   - Sénat (Essonne), slug **melenchon_jean_luc86039k** — https://www.senat.fr/senateur/melenchon_jean_luc86039k.html
     - "Elu le 28 septembre 1986"; "Réélu le 24 septembre 1995 jusqu'au 27 avril 2000 (devenu membre du Gouvernement)";
       "Réélu le 26 septembre 2004"; "Fin de mandat le 7 janvier 2010 (Élu député européen)".
   - European Parliament, id **96742** — https://www.europarl.europa.eu/meps/fr/96742 (403);
     API https://data.europarl.europa.eu/api/v2/meps/96742?format=application%2Fld%2Bjson
     - 7th term 2009-07-14 → 2014-06-30; 8th term 2014-07-01 → 2017-06-18.
   - Assemblée nationale, id **PA2150**, Bouches-du-Rhône 4th — https://www.assemblee-nationale.fr/dyn/deputes/PA2150
     - 15th: "Élu le 18 juin 2017 - Mandat du 21 juin 2017 (élections générales) au 21 juin 2022 (Fin de législature)"; "Mandat clos le 21 juin 2022".
3. **Seat today**: none.
4. Other: minister delegate for vocational education 2000–2002; general councillor of Essonne.

### Raphaël Glucksmann — Place publique, candidate of the PS primary

1. **Status: nominated.** Declared on TF1 on 23 Aug 2026; won the primary organised with the PS and GRS on 11 Oct 2026 in the
   first round with 66.17 % (79,613 votes) ahead of Faure 14.46 %, Royal 7.62 %, Maurel 5.92 %, Guedj 5.83 %.
   https://lcp.fr/actualites/primaire-socialiste-vainqueur-des-le-1er-tour-raphael-glucksmann-sera-le-candidat-de-la (fetched).
2. **Mandates**
   - European Parliament, id **197694** — https://www.europarl.europa.eu/meps/fr/197694 (403);
     API https://data.europarl.europa.eu/api/v2/meps/197694?format=application%2Fld%2Bjson
     - 9th term 2019-07-02 → 2024-07-15; 10th term 2024-07-16 → no end date.
   - Assemblée nationale: never. Sénat: never.
3. **Seat today**: yes, 10th European Parliament.
4. Other: co-president of Place publique; no national executive office.

### David Lisnard — Nouvelle Énergie

1. **Status: declared** on 31 Mar 2026 on France 2's 20h, leaving Les Républicains the same day.
   https://www.franceinfo.fr/elections/presidentielle/le-maire-de-cannes-david-lisnard-annonce-sa-candidature-a-l-election-presidentielle-et-officialise-son-depart-des-republicains_7907063.html (fetched).
   Backed by Les Centristes – Le Nouveau Centre since 16 Dec 2026 (https://www.les-centristes.fr/le-nouveau-centre-choisit-david-lisnard/, not fetched).
2. **Never sat in a parliament** (no AN / Sénat / MEP identifier; Wikidata positions: mayor, municipal, community and departmental councillor).
3. **Seat today**: none.
4. Other: mayor of Cannes since 2014, president of the Association des maires de France since 2021, departmental councillor of Alpes-Maritimes.

### Édouard Philippe — Horizons

1. **Status: declared** on 3 Sep 2024 in Le Point ("Je serai candidat à la prochaine élection présidentielle").
   https://www.franceinfo.fr/politique/edouard-philippe/l-ancien-premier-ministre-edouard-philippe-annonce-etre-candidat-a-la-prochaine-election-presidentielle_6761212.html (search result).
2. **Mandates** — Assemblée nationale, id **PA345619**, Seine-Maritime 7th — https://www.assemblee-nationale.fr/dyn/deputes/PA345619
   - 13th: "Mandat du 23 mars 2012 (remplacement d'un député décédé) au 19 juin 2012 (Fin de législature)"
   - 14th: "Réélu le 20 juin 2012 - Mandat du 20 juin 2012 (élections générales) au 15 juin 2017 (Nomination comme membre du Gouvernement)"
   - Sénat: never. European Parliament: never.
3. **Seat today**: none.
4. Other: Prime Minister 2017–2020; mayor of Le Havre 2010–2017 and since 2020.

### Gabriel Attal — Renaissance

1. **Status: declared** on 22 May 2026 at Mur-de-Barrez (Aveyron).
   https://lcp.fr/actualites/presidentielle-2027-gabriel-attal-officialise-sa-candidature-436721 and
   https://www.franceinfo.fr/elections/presidentielle/j-aime-passionnement-la-france-et-j-aime-profondement-les-francais-gabriel-attal-se-declare-candidat-a-l-election-presidentielle-de-2027_8020769.html (search results).
   On 14 Dec 2026 he said the centre-right primary would not happen and that he stays in
   (https://www.lemonde.fr/election-presidentielle-2027/article/2026/12/15/presidentielle-2027-gabriel-attal-enterre-sa-primaire-et-justifie-son-maintien_6821787_6205049.html, not fetched).
2. **Mandates** — Assemblée nationale, id **PA722190**, Hauts-de-Seine 10th — https://www.assemblee-nationale.fr/dyn/deputes/PA722190
   - 15th: "Élu le 18 juin 2017 - Mandat du 21 juin 2017 (élections générales) au 16 novembre 2018 (Nomination comme membre du Gouvernement)"
   - 16th: "Réélu le 19 juin 2022 - Mandat du 22 juin 2022 (élections générales) au 22 juillet 2022 (Nomination comme membre du Gouvernement)"
   - 17th: "Réélu le 7 juillet 2024 - Début de mandat le 8 juillet 2024 (élections générales)" — "Mandat en cours"; president of the EPR group "depuis le 19 juillet 2024".
   - Sénat: never. European Parliament: never.
3. **Seat today**: yes, Assemblée nationale, 17th legislature.
4. Other: Prime Minister 2024; minister of Education 2023–2024, of Public Accounts 2022–2023, government spokesman 2020–2022.

### Bruno Retailleau — Les Républicains

1. **Status: nominated** by LR members on 19 Apr 2026 with 73.4 % (turnout 60.01 %).
   https://www.franceinfo.fr/politique/les-republicains/presidentielle-2027-bruno-retailleau-largement-designe-candidat-par-les-adherents-du-parti-les-republicains_7949957.html (fetched).
   (Public Sénat gives 73.8 %.)
2. **Mandates**
   - Assemblée nationale, id **PA2538**, Vendée 4th — https://www.assemblee-nationale.fr/dyn/deputes/PA2538
     - 10th: "Élu le 27 novembre 1994 - Mandat du 27 novembre 1994 (élection partielle, remplacement d'un député démissionnaire) au 21 avril 1997 (Fin de législature)"
   - Sénat (Vendée), slug **retailleau_bruno04033b** — https://www.senat.fr/senateur/retailleau_bruno04033b.html
     - "Elu le 26 septembre 2004"; "Réélu le 28 septembre 2014"; "Réélu le 27 septembre 2020 jusqu'au 21 octobre 2024 (membre du Gouvernement)";
       "Redevenu Sénateur le 13 novembre 2025"; "Réélu le 27 septembre 2026".
   - European Parliament: never.
3. **Seat today**: yes, Sénat (Vendée), LR group. Gap without a seat: 22 Oct 2024 → 12 Nov 2025.
4. Other: minister of the Interior 2024–2025; president of the Pays de la Loire region 2016–2017 and of the Vendée general council 2010–2015.

### Fabien Roussel — Parti communiste français

1. **Status: nominated** by PCF members, vote of 3–6 Sep 2026, 72.06 %; announced on TF1 on 6 Sep 2026.
   https://lcp.fr/actualites/fabien-roussel-officiellement-candidat-du-pcf-a-l-election-presidentielle-de-2027-441389 and
   https://www.franceinfo.fr/elections/presidentielle/le-communiste-fabien-roussel-officialise-sa-candidature-a-l-election-presidentielle-de-2027-pour-defendre-un-projet-de-rupture_8179856.html (search results).
2. **Mandates** — Assemblée nationale, id **PA720692**, Nord 20th — https://www.assemblee-nationale.fr/dyn/deputes/PA720692
   - 15th: "Élu le 18 juin 2017 - Mandat du 21 juin 2017 (élections générales) au 21 juin 2022 (Fin de législature)"
   - 16th: "Réélu le 19 juin 2022 - Mandat du 22 juin 2022 (élections générales) au 9 juin 2024 (Fin de législature)"; "Mandat clos le 9 juin 2024"
   - Sénat: never. European Parliament: never.
3. **Seat today**: none (not re-elected in 2024).
4. Other: mayor of Saint-Amand-les-Eaux since 2025; PCF national secretary since 2018.

### Éric Zemmour — Reconquête

1. **Status: declared** on 17 Sep 2026 on BFMTV ("Je suis candidat à la présidence de la République").
   https://www.franceinfo.fr/politique/eric-zemmour/eric-zemmour-president-du-parti-d-extreme-droite-reconquete-annonce-sa-candidature-a-l-election-presidentielle_8198141.html (fetched).
   Confirmed 10 Nov 2026 (https://www.lemonde.fr/politique/article/2026/11/10/eric-zemmour-confirme-sa-candidature-a-l-election-presidentielle_6808904_823448.html, not fetched).
2. **Never sat in a parliament.**
3. **Seat today**: none.
4. Other: president of Reconquête since 2021; no elected office.

### Dominique de Villepin — La France humaniste

1. **Status: declared** on 20 Nov 2026, press conference at the Maison de l'Amérique latine, Paris.
   https://www.franceinfo.fr/elections/dominique-de-villepin-annonce-sa-candidature-a-l-election-presidentielle-evoquant-une-decision-lourde-difficile_8292431.html (fetched).
2. **Never sat in a parliament** (never held elected office).
3. **Seat today**: none.
4. Other: Prime Minister 2005–2007; minister of the Interior 2004–2005, of Foreign Affairs 2002–2004; secretary general of the Élysée 1995–2002.

### Nicolas Dupont-Aignan — Debout la France

1. **Status: declared** on 8 Mar 2025 at Yerres, made official on 19 Sep 2026 in the JDD.
   https://www.francetvinfo.fr/politique/nicolas-dupont-aignan/le-souverainiste-nicolas-dupont-aignan-se-lance-pour-la-4e-fois-dans-la-course-a-l-elysee_7118136.html and
   https://www.lejdd.fr/politique/presidentielle-nicolas-dupont-aignan-officialise-sa-candidature-et-fait-le-pari-du-frexit-183876 (neither fetched).
   Listed as declared by franceinfo's portraits (fetched).
2. **Mandates** — Assemblée nationale, id **PA1206**, Essonne 8th — https://www.assemblee-nationale.fr/dyn/deputes/PA1206
   - 11th: "Mandat du 1er juin 1997 (élections générales) au 18 juin 2002 (Fin de législature)"
   - 12th: "Mandat du 19 juin 2002 (élections générales) au 19 juin 2007 (Fin de législature)"
   - 13th: "Mandat du 20 juin 2007 (élections générales) au 19 juin 2012 (Fin de législature)"
   - 14th: "Mandat du 20 juin 2012 (élections générales) au 20 juin 2017 (Fin de législature)"
   - 15th: "Mandat du 21 juin 2017 (élections générales) au 21 juin 2022 (Fin de législature)"
   - 16th: "Mandat du 22 juin 2022 (élections générales) au 9 juin 2024 (Fin de législature)"
   - Sénat: never. European Parliament: never.
3. **Seat today**: none (not re-elected in 2024).
4. Other: mayor of Yerres 1995–2017 and again since March 2026.

### Nathalie Arthaud — Lutte ouvrière

1. **Status: declared** on 8 Dec 2025, press conference in Paris.
   https://www.franceinfo.fr/politique/nathalie-arthaud/presidentielle-2027-nathalie-arthaud-porte-parole-de-lutte-ouvriere-annonce-sa-candidature_7665874.html (search result).
2. **Never sat in a parliament.** 3. **Seat today**: none.
3. Other: municipal councillor of Vaulx-en-Velin 2008–2014.

### Teddy Riner — no party

1. **Status: declared** on 9 Nov 2026 (video on X and interview in Le Parisien).
   https://lcp.fr/actualites/le-judoka-teddy-riner-annonce-sa-candidature-a-l-election-presidentielle-de-2027-444920 and
   https://www.franceinfo.fr/elections/presidentielle/la-resignation-n-est-pas-une-option-teddy-riner-annonce-sa-candidature-a-l-election-presidentielle-2027_8274359.html (search results).
2. **Never sat in a parliament.** 3. **Seat today**: none. 4. Other: none (judoka).

### Natacha Polony — no party, movement "Nous sommes la France"

1. **Status: declared** on 14 Oct 2026 on France Inter.
   https://lcp.fr/actualites/natacha-polony-annonce-sa-candidature-a-l-election-presidentielle-443808 and
   https://www.franceinfo.fr/elections/presidentielle/l-essayiste-natacha-polony-annonce-sa-candidature-a-l-election-presidentielle_8236714.html (search results).
2. **Never sat in a parliament.** 3. **Seat today**: none. 4. Other: none (journalist).

### François Asselineau — Union populaire républicaine

1. **Status: declared**, date not verified. Wikipedia dates the stated intent to an interview in Le Dauphiné libéré on 31 Aug 2023
   but the three references it gives are 2026 articles that merely call him a candidate. Listed as declared by franceinfo's portraits and LCP (both fetched).
   Tested by Cluster17 on 9–10 and 24–26 Nov 2026.
2. **Never sat in a parliament.** 3. **Seat today**: none.
3. Other: Paris councillor 2001–2008.

---

## Section 2 — declared, not polled in Nov–Dec 2026

### Delphine Batho — Génération écologie

1. **Status: declared** on 25 Nov 2025 (interview in Le Nouvel Obs).
   https://www.franceinfo.fr/politique/eelv/l-ex-ministre-delphine-batho-candidate-a-la-presidentielle-pour-reconstruire-une-ecologie-capable-de-gouverner_7639496.html (search result).
   franceinfo lists her as declared on 18 Dec 2026; LCP's list (3 Dec) places her among those who have "not yet made their choice official".
2. **Mandates** — Assemblée nationale, id **PA335999**, Deux-Sèvres 2nd — https://www.assemblee-nationale.fr/dyn/deputes/PA335999
   - 13th: "Mandat du 20 juin 2007 (élections générales) au 16 juin 2012 (Nomination comme membre du Gouvernement)"
   - 14th: "Mandat du 20 juin 2012 (élections générales) au 21 juillet 2012 (Nomination comme membre du Gouvernement)"
   - 14th: "Mandat du 3 août 2013 (reprise de l'exercice du mandat d'un ancien membre du Gouvernement) au 20 juin 2017 (Fin de législature)"
   - 15th: "Mandat du 21 juin 2017 (élections générales) au 21 juin 2022 (Fin de législature)"
   - 16th: "Mandat du 22 juin 2022 (élections générales) au 9 juin 2024 (Fin de législature)"
   - 17th: "Réélue le 7 juillet 2024 - Début de mandat le 8 juillet 2024 (élections générales)" — "Mandat en cours"
   - Sénat: never. European Parliament: never.
3. **Seat today**: yes, Assemblée nationale, 17th legislature.
4. Other: minister of Ecology June 2012–July 2013; minister delegate for Justice May–June 2012.

### Olivier Becht — centre, attached to the EPR group

1. **Status: declared** on 24 Sep 2026 (Paris Match interview, then on the steps of Rixheim town hall).
   https://france3-regions.franceinfo.fr/grand-est/haut-rhin/je-suis-lucide-je-ne-suis-pas-le-favori-olivier-becht-depute-du-haut-rhin-declare-sa-candidature-a-l-election-presidentielle-3422486.html (search result).
   Same remark as Batho about LCP's list.
2. **Mandates** — Assemblée nationale, id **PA642935**, Haut-Rhin 5th — https://www.assemblee-nationale.fr/dyn/deputes/PA642935
   - 15th: "Élu le 18 juin 2017 - Mandat du 21 juin 2017 (élections générales) au 21 juin 2022 (Fin de législature)"
   - 16th: "Mandat du 22 juin 2022 (élections générales) au 4 août 2022 (Nomination comme membre du Gouvernement)"
   - 16th: "Mandat du 12 février 2024 (reprise de l'exercice du mandat d'un ancien membre du Gouvernement) au 9 juin 2024 (Fin de législature)"
   - 17th: "Réélu le 7 juillet 2024 - Début de mandat le 8 juillet 2024 (élections générales)" — "Mandat en cours", "Apparenté au groupe" Ensemble pour la République
   - Sénat: never. European Parliament: never.
3. **Seat today**: yes, Assemblée nationale, 17th legislature.
4. Other: minister delegate for Foreign Trade 2022–2024; mayor of Rixheim 2008–2017.

### Xavier Bertrand — Nous France / Les Républicains

1. **Status: declared intention, formal declaration pending.** "J'ai bien l'intention d'être candidat" (Ouest-France, 3 Feb 2024);
   on 27 Aug 2026 at the Medef event: "Je le serai… mais le moment n'est pas venu"; he refuses any primary.
   https://lcp.fr/actualites/2027-figure-de-la-droite-xavier-bertrand-confirme-qu-il-sera-candidat-a-l-election and
   https://www.franceinfo.fr/elections/presidentielle/xavier-bertrand-figure-de-la-droite-et-president-de-la-region-hauts-de-france-annonce-sa-candidature-a-l-election-presidentielle_8164871.html (search results).
   **Not in franceinfo's list of 37** and listed by LCP among the undecided ("d'ici la fin de l'année"); Wikipedia lists him as declared. Not tested in the Nov–Dec polls.
2. **Mandates** — Assemblée nationale, id **PA267080**, Aisne 2nd — https://www.assemblee-nationale.fr/dyn/deputes/PA267080
   - 12th: "Mandat du 19 juin 2002 (élections générales) au 30 avril 2004 (Nomination comme membre du Gouvernement)"
   - 13th: "Mandat du 20 juin 2007 (élections générales) au 19 juillet 2007 (Nomination comme membre du Gouvernement)"
   - 13th: "Mandat du 15 février 2009 (reprise de l'exercice du mandat d'un ancien membre du Gouvernement) au 15 décembre 2010 (Nomination comme membre du Gouvernement)"
   - 13th: "Mandat du 17 juin 2012 (reprise de l'exercice du mandat d'un ancien membre du Gouvernement) au 19 juin 2012 (Fin de législature)"
   - 14th: "Mandat du 20 juin 2012 (élections générales) au 12 janvier 2016 (Démission)"
   - Sénat: never. European Parliament: never.
3. **Seat today**: none.
4. Other: president of the Hauts-de-France region since 2016; minister of Health 2005–2007, of Labour 2007–2009 and 2010–2012.

### Florian Philippot — Les Patriotes

1. **Status: declared** on 9 May 2026 on France 2.
   https://www.franceinfo.fr/elections/presidentielle/presidentielle-2027-le-souverainiste-florian-philippot-annonce-sa-candidature-a-l-elysee_7993346.html (fetched).
2. **Mandates** — European Parliament, id **110977** — https://www.europarl.europa.eu/meps/fr/110977 (403);
   API https://data.europarl.europa.eu/api/v2/meps/110977?format=application%2Fld%2Bjson
   - 8th term 2014-07-01 → 2019-07-01.
   - Assemblée nationale: never. Sénat: never.
3. **Seat today**: none.
4. Other: regional councillor of Grand Est 2016–2021.

### Jean Lassalle — Résistons

1. **Status: declared** according to franceinfo's portraits (18 Dec 2026) and LCP's list; Wikipedia still files him under "pressentis"
   (fund-raising appeal of 10–15 Jul 2026). No declaration date found.
2. **Mandates** — Assemblée nationale, id **PA1838**, Pyrénées-Atlantiques 4th — https://www.assemblee-nationale.fr/dyn/deputes/PA1838
   - 12th: "Mandat du 19 juin 2002 (élections générales) au 19 juin 2007 (Fin de législature)"
   - 13th: "Mandat du 20 juin 2007 (élections générales) au 19 juin 2012 (Fin de législature)"
   - 14th: "Mandat du 20 juin 2012 (élections générales) au 20 juin 2017 (Fin de législature)"
   - 15th: "Mandat du 21 juin 2017 (élections générales) au 21 juin 2022 (Fin de législature)"; "Mandat clos le 21 juin 2022"
   - Sénat: never. European Parliament: never.
3. **Seat today**: none.
4. Other: mayor of Lourdios-Ichère 1977–2017.

### Candidates of this section who never sat in a parliament

For each: 2. never sat in a parliament; 3. no seat today.

| Person                 | Party                                             | Declaration                                                                                  | Source                                                                                                                                                                                                                                                  | Other offices                                             |
| ---------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Gilles Platret         | divers droite, ex-LR                              | 8 Oct 2026, meeting "Parlons de la France" at Chalon-sur-Saône                               | https://france3-regions.franceinfo.fr/bourgogne-franche-comte/saone-et-loire/chalon-sur-saone/gilles-platret-le-maire-de-chalon-sur-saone-se-declare-candidat-a-l-election-presidentielle-je-m-engage-resolument-vers-2027-3430416.html (search result) | Mayor of Chalon-sur-Saône since 2014, regional councillor |
| Anasse Kazib           | Révolution permanente                             | 1 Jun 2026, campaign video                                                                   | https://www.franceinfo.fr/elections/presidentielle/presidentielle-2027-le-cheminot-anasse-kazib-annonce-sa-candidature_8040020.html (fetched)                                                                                                           | none                                                      |
| Selma Labib            | NPA-Révolutionnaires                              | 17 Jun 2026, party announcement                                                              | https://www.bfmtv.com/politique/elections/presidentielle/presidentielle-2027-le-npa-revolutionnaires-annonce-presenter-la-candidature-de-sa-porte-parole-selma-labib_AD-202606170500.html (not fetched)                                                 | none                                                      |
| Mira Markovic          | Parti animaliste                                  | 2 Oct 2026                                                                                   | https://www.lemonde.fr/politique/article/2026/10/02/presidentielle-2027-le-parti-animaliste-annonce-la-candidature-de-mira-markovic_6787208_823448.html (not fetched)                                                                                   | none                                                      |
| Antoine Mikolajczak    | Équinoxe                                          | Designated by the party: 27 Jun 2026 per Wikipedia (no reference), "in April" per franceinfo | franceinfo portraits (fetched)                                                                                                                                                                                                                          | none                                                      |
| Francis Lalanne        | "Front antirépublicain"                           | Press release of 18 Aug 2026, reported 19 Aug                                                | https://www.franceinfo.fr/elections/presidentielle/presidentielle-2027-le-chanteur-francis-lalanne-officiellement-candidat-premier-meeting-vendredi-a-paris_8153588.html (fetched)                                                                      | none                                                      |
| Sylvain Durif          | Elvita                                            | 23 Aug 2026, video                                                                           | https://www.lefigaro.fr/politique/grand-monarque-et-doux-cingle-complotiste-sylvain-durif-annonce-sa-candidature-a-la-presidentielle-2027-20260825 (not fetched)                                                                                        | none                                                      |
| Pierre Legrand         | Citoyens souverains                               | 17 Jul 2026, TikTok                                                                          | https://www.rtl.fr/actu/politique/presidentielle-2027-qui-est-pierre-legrand-le-candidat-qui-ne-contracte-pas-a-la-republique-7900657283 (not fetched). Not in franceinfo's list                                                                        | none                                                      |
| Benoît Mathieu         | no party                                          | 30 Mar 2026                                                                                  | https://www.lemonde.fr/politique/article/2026/06/14/presidentielle-2027-a-velo-sur-les-routes-de-france-la-campagne-decalee-d-un-candidat-citoyen_6702744_823448.html (not fetched)                                                                     | none                                                      |
| Manolo Mlekuz          | Trajectoire                                       | early 2026                                                                                   | https://www.bfmtv.com/politique/video-a-20-ans-manolo-mlekuz-est-candidat-a-l-election-presidentielle-de-2027_VN-202610220731.html (not fetched)                                                                                                        | none                                                      |
| Erwan Rohou            | Mouvement écologiste indépendant                  | September 2026                                                                               | https://www.lessentiel.lu/fr/story/luxembourgfrance-un-employe-du-luxembourg-candidat-a-la-presidentielle-en-france-103633662 (not fetched)                                                                                                             | none                                                      |
| Juan Branco            | Les Ruches                                        | December 2025                                                                                | franceinfo portraits (fetched)                                                                                                                                                                                                                          | none                                                      |
| Clara Egger            | Solution démocratique                             | 2026 (second attempt after 2022)                                                             | franceinfo portraits (fetched)                                                                                                                                                                                                                          | none                                                      |
| Philippe Petit         | Union des démocrates et écologistes de Martinique | seeking sponsorships since 2023                                                              | franceinfo portraits (fetched)                                                                                                                                                                                                                          | none mentioned                                            |
| Augustin Billetdoux    | no party                                          | September 2025, video                                                                        | franceinfo portraits (fetched)                                                                                                                                                                                                                          | none (former adviser to a deputy)                         |
| Joël Chevé             | La France adulte                                  | not dated                                                                                    | franceinfo portraits (fetched)                                                                                                                                                                                                                          | none mentioned                                            |
| Christian Collovati    | no party                                          | not dated                                                                                    | franceinfo portraits (fetched)                                                                                                                                                                                                                          | none mentioned                                            |
| Jean-François Legendre | À nous maintenant                                 | not dated                                                                                    | franceinfo portraits (fetched)                                                                                                                                                                                                                          | none mentioned                                            |
| Serge Tinland          | no party                                          | not dated                                                                                    | franceinfo portraits (fetched)                                                                                                                                                                                                                          | none mentioned                                            |

For the last six, "never sat" means only that franceinfo's portrait mentions no mandate and that no official profile was found under that name
(Philippe Petit is a common name: not checked person by person).

---

## Section 3 — polled in Nov–Dec 2026, not a candidate today

### Marine Tondelier — Les Écologistes — withdrawn

1. **Status: withdrawn on 13 Dec 2026.** Declared on 22 Oct 2025 in Le Nouvel Obs
   (https://www.franceinfo.fr/elections/presidentielle/la-patronne-des-ecologistes-marine-tondelier-se-declare-candidate-a-l-election-presidentielle-de-2027_7568824.html, fetched;
   Wikipedia's sentence says "22 octobre 2026", a typo against its own reference).
   Party members approved the coalition agreement with LFI by about 67 %, turnout 75 %; "Je quitte la course à l'Élysée, mais sûrement pas le débat présidentiel".
   https://www.france24.com/fr/france/20261213-pr%C3%A9sidentielle-2027-les-%C3%A9cologistes-choisissent-67-soutenir-jean-luc-m%C3%A9lenchon-abandon-marine-tondelier (fetched).
   She still has her own column in every December poll listed.
2. **Never sat in a parliament.** 3. **Seat today**: none.
3. Other: regional councillor of Hauts-de-France; municipal councillor at Hénin-Beaumont.

### François Ruffin — Debout ! — withdrawn

1. **Status: withdrawn on 21 Nov 2026**, endorsing no one. Had declared on 1 Apr 2025 (Wikipedia; Le Monde 6 Apr 2025, not fetched).
   https://lcp.fr/actualites/francois-ruffin-se-retire-de-la-presidentielle-2027-sans-soutenir-aucun-des-candidats-de (fetched).
2. **Mandates** — Assemblée nationale, id **PA722142**, Somme 1st — https://www.assemblee-nationale.fr/dyn/deputes/PA722142
   - 15th: "Élu le 18 juin 2017 - Mandat du 21 juin 2017 (élections générales) au 21 juin 2022 (Fin de législature)"
   - 16th: "Réélu le 19 juin 2022 - Mandat du 22 juin 2022 (élections générales) au 9 juin 2024 (Fin de législature)"
   - 17th: "Réélu le 7 juillet 2024 - Début de mandat le 8 juillet 2024 (élections générales)" — "Mandat en cours", group Écologiste et Social
   - Sénat: never. European Parliament: never.
3. **Seat today**: yes, Assemblée nationale, 17th legislature.
4. Other: none.

### Karim Bouamrane — Parti socialiste — withdrawn

1. **Status: withdrawn on 3 Dec 2026**, backing Glucksmann; had declared on 9 Jun 2026.
   https://www.franceinfo.fr/elections/le-maire-de-saint-ouen-karim-bouamrane-annonce-le-retrait-de-sa-candidature-a-l-election-presidentielle-et-son-soutien-a-raphael-glucksmann_8312481.html and
   https://lcp.fr/actualites/presidentielle-2027-karim-bouamrane-le-maire-ps-de-saint-ouen-retire-sa-candidature-et (search results).
2. **Never sat in a parliament.** 3. **Seat today**: none.
3. Other: mayor of Saint-Ouen-sur-Seine; departmental councillor of Seine-Saint-Denis.

### François Hollande — Parti socialiste — only polled

1. **Status: not a candidate; only polled** (Elabe, 10–11 Dec 2026, as PS candidate in one hypothesis; also October polls).
   He says Glucksmann "est le candidat du PS" and that he will decide at the end of January or in February 2027.
   https://www.franceinfo.fr/elections/presidentielle-2027-francois-hollande-pret-a-se-declarer-candidat_8305059.html (search result);
   https://www.lemonde.fr/politique/article/2026/11/20/presidentielle-2027-francois-hollande-laisse-a-raphael-glucksmann-jusqu-a-fevrier-pour-convaincre_6813599_823448.html (not fetched).
2. **Mandates**
   - Assemblée nationale, id **PA1654**, Corrèze 1st — https://www.assemblee-nationale.fr/dyn/deputes/PA1654
     - 9th: "Élu le 12 juin 1988 - Mandat du 13 juin 1988 (élections générales) au 1er avril 1993 (Fin de législature)"
     - 11th: "Mandat du 1er juin 1997 (élections générales) au 18 juin 2002 (Fin de législature)"
     - 12th: "Mandat du 19 juin 2002 (élections générales) au 19 juin 2007 (Fin de législature)"
     - 13th: "Mandat du 20 juin 2007 (élections générales) au 14 mai 2012 (Élection à la Présidence de la République)"
     - 17th: "Réélu le 7 juillet 2024 - Début de mandat le 8 juillet 2024 (élections générales)" — "Mandat en cours", group Socialistes et apparentés
   - European Parliament, id **4285** — https://www.europarl.europa.eu/meps/fr/4285 (403);
     API https://data.europarl.europa.eu/api/v2/meps/4285?format=application%2Fld%2Bjson
     - 5th term 1999-07-20 → 1999-12-17.
   - Sénat: never.
3. **Seat today**: yes, Assemblée nationale, 17th legislature.
4. Other: President of the Republic 2012–2017; mayor of Tulle 2001–2008; president of the Corrèze general council 2008–2012.

### Christine Lagarde — no party — only polled

1. **Status: not a candidate; only polled** (Cluster17, 9–10 Nov 2026, 8 % and 14 % depending on the hypothesis).
   Wikipedia files her under "ayant décliné", on the strength of Le Point, 1 Dec 2026
   (https://www.lepoint.fr/monde/exit-la-presidentielle-cap-sur-davos-comment-christine-lagarde-prepare-lapres-bce-EE3VU4TAVJBCLAM47HHHTRNSAA/, not fetched).
2. **Never sat in a parliament.** 3. **Seat today**: none.
3. Other: president of the ECB 2019–2026; managing director of the IMF 2011–2019; minister of the Economy 2007–2011.

---

## Section 4 — declared earlier, out before the Nov–Dec polls

### Bernard Cazeneuve — La Convention

1. **Status: withdrawn.** Wikipedia: declared in an interview with Le Parisien in July 2026
   (https://www.lemonde.fr/politique/article/2026/07/16/presidentielle-2027-bernard-cazeneuve-se-declare-candidat-dans-un-entretien-au-parisien-et-decline-la-primaire-socialiste_6723827_823448.html, not fetched).
   On 18 Dec 2026 he made his support for Glucksmann official at a joint press conference
   (https://lcp.fr/actualites/presidentielle-bernard-cazeneuve-officialise-son-soutien-a-la-candidature-de-raphael, fetched; that article only says he "had considered" running).
2. **Mandates** — Assemblée nationale, id **PA785**, Manche 4th — https://www.assemblee-nationale.fr/dyn/deputes/PA785
   - 11th: "Élu le 12 juin 1997 - Mandat du 1er juin 1997 (élections générales) au 18 juin 2002 (Fin de législature)"
   - 13th: "Mandat du 20 juin 2007 (élections générales) au 16 juin 2012 (Nomination comme membre du Gouvernement)"
   - 14th: "Mandat du 20 juin 2012 (élections générales) au 21 juillet 2012 (Nomination comme membre du Gouvernement)"
   - 14th: "Mandat du 16 juin 2017 (reprise de l'exercice du mandat d'un ancien membre du Gouvernement) au 20 juin 2017 (Fin de législature)"
   - Sénat: never. European Parliament: never.
3. **Seat today**: none. 4. Other: Prime Minister 2016–2017; minister of the Interior 2014–2016.

### Clémentine Autain — L'Après

1. **Status: withdrawn on 11 Jul 2026** (candidate for the unitary left primary since March 2025; backs Mélenchon). Le Monde, not fetched; franceinfo's portraits confirm "renounced in July 2026".
2. **Mandates** — Assemblée nationale, id **PA588884**, Seine-Saint-Denis 11th — https://www.assemblee-nationale.fr/dyn/deputes/PA588884
   - 15th: "Mandat du 21 juin 2017 (élections générales) au 21 juin 2022 (Fin de législature)"
   - 16th: "Mandat du 22 juin 2022 (élections générales) au 9 juin 2024 (Fin de législature)"
   - 17th: "Réélue le 30 juin 2024 - Début de mandat le 1er juillet 2024 (élections générales)" — "Mandat en cours"
3. **Seat today**: yes, Assemblée nationale. 4. Other: none national.

### Benjamin Lucas-Lundy — Génération.s

1. **Status: withdrawn on 7 Jul 2026** (candidate for the unitary left primary since 14–15 May 2026; backs Mélenchon). Le Monde, not fetched.
2. **Mandates** — Assemblée nationale, id **PA795636**, Yvelines 8th — https://www.assemblee-nationale.fr/dyn/deputes/PA795636
   - 16th: "Élu le 19 juin 2022 - Mandat du 22 juin 2022 (élections générales) au 9 juin 2024 (Fin de législature)"
   - 17th: "Réélu le 7 juillet 2024 - Début de mandat le 8 juillet 2024 (élections générales)" — "Mandat en cours"
3. **Seat today**: yes, Assemblée nationale. 4. Other: none.

### Lydie Massard — Union démocratique bretonne

1. **Status: withdrawn on 9 Sep 2026** (candidate for the unitary left primary since April 2026). Ouest-France, not fetched; franceinfo: "renounced in early September 2026".
2. **Mandates** — European Parliament, id **249285** — https://www.europarl.europa.eu/meps/fr/249285 (403);
   API https://data.europarl.europa.eu/api/v2/meps/249285?format=application%2Fld%2Bjson
   - 9th term 2023-09-24 → 2024-07-15.
3. **Seat today**: none. 4. Other: none.

### The four beaten candidates of the PS primary (11 Oct 2026)

Source for the result: https://lcp.fr/actualites/primaire-socialiste-vainqueur-des-le-1er-tour-raphael-glucksmann-sera-le-candidat-de-la (fetched).

- **Olivier Faure** (PS) — AN id **PA609332**, Seine-et-Marne 11th — https://www.assemblee-nationale.fr/dyn/deputes/PA609332
  - 14th: "Mandat du 20 juin 2012 (élections générales) au 20 juin 2017 (Fin de législature)"
  - 15th: "Mandat du 21 juin 2017 (élections générales) au 21 juin 2022 (Fin de législature)"
  - 16th: "Mandat du 22 juin 2022 (élections générales) au 9 juin 2024 (Fin de législature)"
  - 17th: "Réélu le 30 juin 2024 - Début de mandat le 1er juillet 2024 (élections générales)" — "Mandat en cours"
  - Seat today: Assemblée nationale.
- **Ségolène Royal** (PS) — AN id **PA2650**, Deux-Sèvres 2nd — https://www.assemblee-nationale.fr/dyn/deputes/PA2650
  - 9th: "Élue le 12 juin 1988 - Mandat du 13 juin 1988 (élections générales) au 2 mai 1992 (Nomination comme membre du Gouvernement)"
  - 10th: "Mandat du 2 avril 1993 (élections générales) au 21 avril 1997 (Fin de législature)"
  - 11th: "Mandat du 1er juin 1997 (élections générales) au 4 juillet 1997 (Nomination comme membre du Gouvernement)"
  - 12th: "Mandat du 19 juin 2002 (élections générales) au 19 juin 2007 (Fin de législature)"; "Mandat clos le 19 juin 2007"
  - Seat today: none. Other: minister several times; president of the Poitou-Charentes region 2004–2014.
- **Emmanuel Maurel** (GRS) — AN id **PA842271**, Val-d'Oise 3rd — https://www.assemblee-nationale.fr/dyn/deputes/PA842271
  - 17th: "Élu le 7 juillet 2024 - Début de mandat le 8 juillet 2024 (élections générales)" — "Mandat en cours", group Gauche Démocrate et Républicaine
  - European Parliament, id **24505** — API https://data.europarl.europa.eu/api/v2/meps/24505?format=application%2Fld%2Bjson
    — 8th term 2014-07-01 → 2019-07-01; 9th term 2019-07-02 → 2024-07-15.
  - Seat today: Assemblée nationale.
- **Jérôme Guedj** (PS) — AN id **PA1567**, Essonne 6th — https://www.assemblee-nationale.fr/dyn/deputes/PA1567
  - 13th: "Mandat du 17 juin 2012 (remplacement d'un député nommé au Gouvernement) au 19 juin 2012 (Fin de législature)"
  - 14th: "Mandat du 22 juillet 2012 (remplacement d'un député nommé au Gouvernement) au 2 mai 2014 (Reprise de l'exercice du mandat d'un ancien membre du Gouvernement)"
  - 16th: "Mandat du 22 juin 2022 (élections générales) au 9 juin 2024 (Fin de législature)"
  - 17th: "Réélu le 7 juillet 2024 - Début de mandat le 8 juillet 2024 (élections générales)" — "Mandat en cours"
  - Seat today: Assemblée nationale.

---

## Outside the field today, worth watching

- **Jordan Bardella** (RN): not a candidate, backs Le Pen, not tested in first-round polls of Nov–Dec 2026. He is the fallback if the
  Cour de cassation ruling of spring 2027 goes against her. MEP id **131580**: 9th term 2019-07-02 → 2024-07-15, 10th term 2024-07-16 → ongoing
  (https://data.europarl.europa.eu/api/v2/meps/131580?format=application%2Fld%2Bjson). Never an AN deputy or senator.
- "Pressentis" on Wikipedia, neither declared nor polled in Nov–Dec: Jean-Noël Barrot, Aurore Bergé, Yaël Braun-Pivet, Thierry Breton,
  Philippe de Villiers. Their mandates were not researched.
- Philippe Poutou (NPA-L'Anticapitaliste) is not running: the party backs Mélenchon since 28–29 Jun 2026.

## What could not be verified

1. **Poll notices**: the names tested in November–December come from Wikipedia's transcription; the Commission des sondages PDFs were not opened.
2. **europarl.europa.eu/meps profile pages**: HTTP 403 for automated fetches. Terms and dates come from the Parliament's open-data API instead; the profile URLs are given but were not read.
3. **Declaration dates backed only by an unreadable outlet** (marked _not fetched_): Dupont-Aignan, Labib, Markovic, Durif, Legrand, Mathieu, Mlekuz, Rohou,
   Zemmour's confirmation of 10 Nov, Attal's 14 Dec statement, Cazeneuve's July declaration, Autain's, Lucas-Lundy's and Massard's withdrawals, Lagarde's refusal.
4. **Asselineau**: no dated declaration found. **Lassalle**: declared for franceinfo and LCP, "pressenti" for Wikipedia, no date.
   **Mikolajczak**: 27 Jun 2026 (Wikipedia) versus April (franceinfo). **Bertrand**: says he will run but had not formally declared at the last source read; absent from franceinfo's list.
   **Batho, Becht, Platret**: declared for franceinfo (18 Dec), "not yet official" in LCP's list (3 Dec).
5. **"Never sat in a parliament"** is an absence check (Wikidata identifiers and positions, press portraits), not confirmed by a search on each chamber's site.
   Weakest for Petit, Billetdoux, Chevé, Collovati, Legendre, Tinland, Legrand, Mathieu, Mlekuz, Rohou, Markovic, Labib.
6. **Le Pen's eligibility** is settled only until the Cour de cassation rules (hearing 4 Mar 2027).
7. **Election dates** (18 Apr / 2 May 2027) and the sponsorship deadline (12 Mar 2027) come from Wikipedia and press, not from a decree.
8. AN lines were read through a summarising model: lines longer than 125 characters were returned in two pieces and re-joined here.
