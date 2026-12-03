# Design – Boligvelgeren

Dette dokumentet beskriver designvalgene for Boligvelgeren, nettsiden der boligkjøpere finner, sammenligner og melder seg på visning i et nytt boligprosjekt fra EIER AS. Designet bygger på Remote Design Sprinten (Dokumentasjon 1) og funnene fra brukertesten med sju testpersoner.

Alle som lager noe i frontend, skal følge dette dokumentet. Fargene, skriftene og målene finnes som CSS-variabler i `frontend/src/styles/tokens.css`. Bruk alltid variablene, aldri hex-koder direkte i komponentene.

## Innhold

1. [Hvorfor designet ser slik ut](#1-hvorfor-designet-ser-slik-ut)
2. [Fem regler fra brukertesten](#2-fem-regler-fra-brukertesten)
3. [Farger](#3-farger)
4. [Typografi](#4-typografi)
5. [Avstand, hjørner og skygge](#5-avstand-hjørner-og-skygge)
6. [Ikoner](#6-ikoner)
7. [Komponenter](#7-komponenter)
8. [Skjermer](#8-skjermer)
9. [Tilgjengelighet](#9-tilgjengelighet)
10. [Språk og tone](#10-språk-og-tone)
11. [Lenker](#11-lenker)

---

## 1. Hvorfor designet ser slik ut

Målet fra design-sprinten var:

> Om to år finner boligkjøpere riktig bolig i et nytt prosjekt på egen hånd, forstår forskjellene mellom boligene og melder interesse med trygghet, uten å måtte ringe megler for enkle spørsmål.

Brukertesten viste tre ting:

| Sprintspørsmål | Resultat | Hva det betyr for designet |
|---|---|---|
| Kan kjøpere navigere visuelt i bygget? | 6 av 7 svarte bra eller svært bra | Fasaden beholdes som hovedverktøy |
| Kan vi vise reelle forskjeller mellom boligene? | Sammenligningen var svakest: 3 av 7 svarte dårlig | Sammenligningen er bygget helt om |
| Kan en førstegangskjøper føle seg trygg uten megler? | Bare 1 av 7 svarte bra | Trygghet er synlig på hvert steg, og megler er alltid ett klikk unna |

Derfor er designet **rolig og tydelig**:

- **Én mørk fjordblå hovedfarge.** Den gir ro og trygghet.
- **To signalfarger som alltid betyr det samme.** Oransje betyr sol, og grønt betyr «passer deg» eller «bedre».
- **Lys bakgrunn med hvite kort.** Det gjør det lett å se hva som hører sammen.
- **En serifskrift til overskrifter og priser.** Det gir et mer eksklusivt preg, og prisen blir lett å finne.

## 2. Fem regler fra brukertesten

Disse reglene gjelder alle skjermer. Bryter en endring en av dem, skal det diskuteres i teamet først.

1. **Totalpris først.** Vis alltid totalpris med omkostninger øverst, aldri bare prisen. Fire av fem testpersoner lette etter totalprisen.
2. **Bare forskjellene.** En sammenligning viser maks fem rader, skjuler like verdier og markerer den beste verdien med en grønn «Bedre»-etikett.
3. **Si hva som binder.** Trygghetsboksen står ved hver knapp som kan føles forpliktende, og den sier tydelig at visning og interesse er uforpliktende.
4. **Alltid en vei til et menneske.** «Snakk med megler» ligger i toppen på hver side.
5. **Faste valg i stedet for glidere.** Sol vises med faste tidspunkter (morgen, ettermiddag, kveld), fordi solglideren forvirret testpersonene.

## 3. Farger

Alle farger er definert i `frontend/src/styles/tokens.css`. Navnet i første kolonne er variabelnavnet uten `--`.

| Variabel | Hex | Brukes til |
|---|---|---|
| `fjord-900` | `#12303F` | Primærfarge: knapper, valgte chips, toppstripe på mørke kort. Hvit tekst oppå. |
| `fjord-700` | `#1F4A5C` | Sekundære mørke flater, vann i illustrasjoner. |
| `fjord-500` | `#3A7189` | Fjell og vann i illustrasjoner. Ikke til tekst. |
| `fjord-100` | `#E3EEF2` | Info-flater og etiketter for utsikt. Tekst i `fjord-700`. |
| `mist` | `#F3F6F7` | Sidebakgrunn. |
| `white` | `#FFFFFF` | Kort og paneler. |
| `ink-900` | `#15232C` | Brødtekst og overskrifter. |
| `ink-600` | `#51616B` | Sekundær tekst på `white` og `mist`. |
| `line` | `#DCE3E6` | Kanter og skillelinjer. |
| `input-border` | `#C5D0D5` | Kant på inputfelt. |
| `sun-500` | `#E8894A` | **Bare sol:** solsymbol, solfelt og ringen rundt valgt leilighet. Aldri tekst. |
| `sun-100` | `#FCEBDD` | Flater om sol og utsikt. Tekst i `sun-ink`. |
| `sun-ink` | `#8A4317` | Tekst på `sun-100`. |
| `match-600` | `#23795A` | **Bare** «passer deg» og «Bedre». Hvit tekst oppå. |
| `match-100` | `#DDF1E8` | Trygghetsboks og match-etiketter. Tekst i `match-ink`. |
| `match-ink` | `#14513B` | Tekst på `match-100`. |
| `sold` | `#C9D1D5` | Solgte leiligheter i fasaden. Tekst i `ink-600`. |
| `bar-neutral` | `#9FB4BE` | Stolper som ikke vinner i sammenligningen. |

**Regler for farger**

- Grønt brukes aldri til pynt. Ser brukeren grønt, skal det bety at noe passer eller er bedre.
- Oransje brukes aldri til tekst, fordi kontrasten er for lav. Bruk `sun-ink` på `sun-100` i stedet.
- Bakgrunnen er alltid `mist`, og kortene er alltid `white`.

## 4. Typografi

To skrifter fra Google Fonts:

- **Fraunces** (vekt 600): overskrifter, priser og store tall.
- **DM Sans** (vekt 400, 500, 600 og 700): all annen tekst.

| Navn | Skrift | Størrelse / linjehøyde | Vekt | Brukes til |
|---|---|---|---|---|
| `display` | Fraunces | 72 / 76 px | 600 | Stor overskrift på forsiden |
| `heading-1` | Fraunces | 52 / 58 px | 600 | Sidetittel |
| `price` | Fraunces | 44 / 50 px | 600 | Totalpris |
| `heading-2` | Fraunces | 28 / 34 px | 600 | Seksjonstittel |
| `body-lg` | DM Sans | 18 / 28 px | 400 | Ingress |
| `body` | DM Sans | 16 / 24 px | 400 | Brødtekst |
| `label` | DM Sans | 15 / 20 px | 600 | Knapper, chips, etiketter |
| `eyebrow` | DM Sans | 12 / 16 px | 600 | Små overtitler i STORE BOKSTAVER, avstand 0,1 em |

Prisen står alltid i Fraunces, så den er lett å finne på alle sider.

## 5. Avstand, hjørner og skygge

| Variabel | Verdi | Brukes til |
|---|---|---|
| `space-2` | 8 px | Mellom etiketter og chips |
| `space-4` | 16 px | Mellom kort i en liste |
| `space-7` | 28 px | Innvendig luft i store kort |
| `space-14` | 56 px | Sidemarg på desktop |
| `radius-sm` | 8 px | Fasade-enheter |
| `radius-md` | 14 px | Knapper og inputfelt |
| `radius-lg` | 28 px | Store kort og paneler |
| `radius-pill` | 999 px | Chips og etiketter |
| `shadow-card` | se `frontend/src/styles/tokens.css` | Bare det viktigste kortet på siden, for eksempel priskortet |

Innholdet er maks 1328 px bredt og står midt på siden.

## 6. Ikoner

- Linjeikoner, 24 × 24 px, strek 2 px, avrundede ender og hjørner.
- Fargen følger teksten rundt.
- Ingen emoji i grensesnittet.
- Ikoner uten tekst ved siden av skal ha `aria-label`.
- Ikonene som brukes: pil høyre/venstre, hjerte, sol, hake, skjold med hake, snakkeboble, kalender, dokument, lås, send, del.
- Forslag: bruk `lucide-react`, som har alle disse.

## 7. Komponenter

Hver komponent skal ligge i `frontend/src/components/`, med én mappe per komponent.

### Button

| Variant | Utseende | Brukes til |
|---|---|---|
| `primary` | `fjord-900` med hvit tekst | Hovedhandlingen på siden. Bare én per område. |
| `secondary` | Hvit med 1 px `line`-kant | Andre handlinger, for eksempel «Lagre» |
| `link` | Tekst i `fjord-900` | «Hopp over», «Endre svarene» |

- Høyde 52–56 px og hjørner `radius-md`.
- Teksten sier hva som skjer, for eksempel «Meld meg på visning».

### Chip (valgknapp)

- Høyde 44 px og hjørner `radius-pill`.
- **Av:** hvit med `line`-kant.
- **På:** `fjord-900` med hvit tekst og en hake foran.
- Brukes til boligtype, budsjett, antall rom, «hva er viktigst» og valg av tidspunkt.

### Badge (etikett)

| Variant | Farger | Eksempel |
|---|---|---|
| `match` | `match-100` / `match-ink` | «94 % match» |
| `better` | `match-600` / hvit | «Bedre» |
| `sun` | `sun-100` / `sun-ink` | «Kveldssol kl. 13–21» |
| `info` | `fjord-100` / `fjord-700` | «Sjø fra stua» |

### Input

- Synlig `<label>` over feltet. Aldri bare placeholder.
- Høyde 48 px, kant `#C5D0D5` og hjørner `radius-md`.
- Valgfrie felt merkes med «(valgfritt)».

### FasadeEnhet (en bolig i fasaden)

| Status | Utseende |
|---|---|
| `passer` | `match-600` med hvit tekst og match-prosent under |
| `ledig` | Hvit med mørk tekst |
| `reservert` | `fjord-100` med stiplet kant i `fjord-500` og tekst i `fjord-700` |
| `solgt` | `sold` med teksten «Solgt» |
| `valgt` | 3 px ring i `sun-500` rundt enheten |

Hver enhet er en `<button>` med `aria-label`, for eksempel «Leilighet B-302, passer deg».

Prosjektet har fire boligtyper. Leilighetene vises i bygget, etasje for etasje. Rekkehus, tomannsboliger og eneboliger 
vises som egne hus foran bygget.

### Boligdata

Boligene ligger i `frontend/src/data/boliger.csv`: 32 boliger, fordelt på 24 leiligheter, 4 rekkehus, 2 tomannsboliger 
og 2 eneboliger. Hver bolig har status `Ledig`, `Reservert` eller `Solgt`. Totalpris er pris pluss omkostninger. Bare ledige boliger kan passe kjøperen.

### MatchKort

Kort i listen over boliger som passer. Det viser:

- leilighetsnummer, rom, kvadratmeter og etasje
- pris
- to etiketter: én for sol og én for utsikt
- en match-stolpe i `match-600`
- knappene «Se bolig» og «Lagre»

### TrygghetsBoks

- `match-100`-flate med skjoldikon og tekst i `match-ink`.
- Første setning er i fet skrift, for eksempel «**Helt uforpliktende.** Du binder deg ikke til noe.»
- Står ved alle knapper for visning, interesse og innsending.

### Header

- Til venstre: logo med «E» og prosjektnavnet.
- I midten: lenkene «Boligene», «Nabolaget» og «Slik kjøper du nybygg».
- Til høyre: «Favoritter» med antall, og knappen «Snakk med megler».
- Står på alle sider.

## 8. Skjermer

| # | Skjerm | Side i React | Hva er nytt sammenlignet med prototypen |
|---|---|---|---|
| 1 | Annonse | – (bilde til sosiale medier) | Ryddigere bilde, tydelige nøkkeltall og én knapp |
| 2 | Forside og tre spørsmål | `Landingsside` og `TreSporsmal` (adressen `/sporsmal`) | Fremdriftslinje, tydelige chips, trygghetslinje nederst |
| 3 | Boliger som passer | `Treff` | Klikkbar fasade. Valgt bolig markeres både i fasaden og i listen |
| 4 | Bolig B-302 | `Bolig` | Totalpris øverst, sol med faste tidspunkter, megler-kort |
| 5 | Spør om boligen | `Sporsmal` | Kilde på hvert svar, «Når binder du deg?», «Send til megler» |
| 6 | Anbefalt for deg | `Anbefalt` | Tre kort med begrunnelse og forklaring av match-prosenten |
| 7 | Favoritter og visning | `Favoritter` | **Ny sammenligning:** kort oppsummering, «Bare forskjeller», stolper og «Bedre» |
| 8 | Bekreftelse | `Bekreftelse` | «Hva skjer nå?» i tre steg |

**Plassholdere som må fylles inn fra salgsoppgaven:** svar om parkering og felleskostnader, ekte plantegninger og bilder. Boligene på nettsiden kommer fra `boliger.csv`.

## 9. Tilgjengelighet

- Tekst har minst 4,5:1 kontrast mot bakgrunnen.
- Klikkbare flater er minst 44 × 44 px.
- Bruk ekte `<button>`, `<a>`, `<input>` og `<label>`. Aldri `onClick` på en `<div>`.
- Farger som skal skilles, skiller seg også i lyshet, ikke bare i fargetone.
- Siden skal fungere på mobil, fordi mange kommer fra Instagram og Finn. Menyen og kolonnene brytes under hverandre på smal skjerm.

## 10. Språk og tone

- Norsk bokmål, du-form og korte setninger.
- Knapper sier hva som skjer: «Meld meg på visning», ikke «Send inn».
- Unngå meglerspråk. Skriv «totalpris med omkostninger», ikke «totalkostnad inkl. omk.».
- Si alltid hvor et tall kommer fra, for eksempel «Kilde: salgsoppgave, side 4».

## 11. Lenker

- **Figma-prototype fra design-sprinten:** https://www.figma.com/proto/f9bNQQrFzNVeLW0QfJ3fzo/Figma-prototype


