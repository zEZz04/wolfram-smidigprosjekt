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
| `reservert` | `fjord-100` / `fjord-700`, stiplet kant i `fjord-500` | «Reservert» |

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

Backend har en kopi av samme fil i `backend/src/main/resources/data/boliger.csv`. Endrer dere boligene, må begge filene endres.

- `GET /api/boliger` gir alle boligene.
- `POST /api/sok` tar imot svarene fra de tre spørsmålene og gir boligene sortert etter match.

Match i prosent regnes ut i `MatchBeregner` i backend: budsjett gir opptil 40 poeng, soverom 35 poeng og «hva er viktigst» 25 poeng. Solgte boliger tas ikke med. En bolig «passer deg» når den er ledig og har minst 75 % match. Vi regner antall soverom som rom minus 1, fordi en av rommene er stue.

Svarene lagres bare i nettleseren (localStorage), slik at kjøperen ikke trenger å logge inn.

### MatchKort

Kort i listen over boliger som passer. Det viser:

- bilde eller plantegning øverst, med en knapp for å bytte mellom dem
- leilighetsnummer, rom, kvadratmeter og etasje
- totalpris med omkostninger
- to etiketter: én for sol og én for utsikt
- en match-stolpe i `match-600`, og en kort begrunnelse med hake eller kryss for hvert svar
- knappen «Lagre» med hjerte. Hjertet fylles når boligen er lagret, og antallet vises ved «Favoritter» i Header
- knappen «Se boligen», som åpner boligsiden. Navnet og bildet er også lenker dit
- lenken «Spør om boligen», som åpner chatten med boligen valgt

Komponenten ligger i `frontend/src/components/MatchKort/` og brukes både på `Treff` og `Favoritter`. Har kjøperen ikke svart på de tre spørsmålene, vises kortet uten match-stolpe og begrunnelse.

Favorittene lagres i nettleseren (localStorage) som en liste med enhetsnumre, se `frontend/src/favoritter.js`.

### Galleri

- Bildegalleri øverst på boligsiden. Kjøperen blar med pilene, piltastene, ved å sveipe eller ved å trykke på et lite bilde.
- Hver boligtype har fem bilder (stue, soverom, bad, balkong eller hage, og bygget), og plantegningen ligger sist.
- Hvert bilde er merket «Illustrasjon» og hva det viser, og telleren viser for eksempel «2 av 6».
- Komponenten ligger i `src/components/Galleri/`, og listen over bilder per boligtype står i `src/boligbilder.js`.

### Plantegning

- Tegnes i kode ut fra boligdataene: stue og kjøkken til venstre, soverom til høyre, bad og entré nederst.
- Solretningen vises med en sol i `sun-500` utenfor veggen på solsiden, og nord er markert med en pil.
- Teksten «Illustrasjon, ikke ekte plantegning» står alltid under.
- I galleriet på boligsiden kan kjøperen bytte mellom «Tegning» og «3D». 3D viser plantegningen som et dukkehus uten 
  tak, med navn og m² i hvert rom. Sola står på solsiden og kaster skygger fra veggene, så man ser hvilke rom som 
  får sol. Rommene regnes ut av samme kode som tegningen (`lagRom`), så de to viser alltid det samme. Komponentene 
  er `Plantegning3D` og `PlantegningVisning`.

### Chat («Spør om boligene»)

- Flytende knapp nede til høyre på alle sider, i `fjord-900`. Åpner et panel med samtalen.
- «Spør om denne boligen» på hvert MatchKort åpner chatten med boligen valgt, og forslagene handler da om den boligen.
- Tre forslag til spørsmål står som chips før samtalen starter, så kjøperen slipper å finne på et spørsmål selv.
- Svarene kommer fra `/api/chat` i backend, som bruker Gemini. Boten får bare boligdataene og reglene fra kapittel 2 og 10, og skal alltid oppgi kilde, vise totalpris og si hva som binder.
- Spør kjøperen om noe som ikke står i boligdataene (parkering, frister, kontrakt), sier boten at det står i salgsoppgaven og viser til megler.
- Nederst står alltid «Svarene er laget av AI og kan være feil. Sjekk viktige ting med megler.», en påminnelse om ikke å skrive personopplysninger, og knappen «Send til megler». Chatten erstatter ikke megler (regel 4).
- «Send til megler» bytter panelet til MeglerSkjema, med det siste spørsmålet og boligen fylt inn. Kjøperen mister ikke samtalen, og kommer tilbake til den med «Tilbake til chatten».
- Samtalen lagres ikke. Den forsvinner når siden lastes på nytt.
- Nøkkelen til Gemini ligger bare i `.env` på serveren (se `.env.example`), aldri i frontend eller på GitHub. Uten nøkkel svarer chatten at den ikke er satt opp, og viser til megler.
- Komponenten ligger i `src/components/Chat/`, og `apneChat(enhet)` i `src/chat.js` åpner den fra andre komponenter.

### MeglerSkjema («Send til megler»)

- Brukes i chatpanelet og på siden `/megler`. «Snakk med megler» i Header går til `/megler`, og på boligsiden til `/megler?enhet=L0302`.
- Feltene er spørsmålet, navn (valgfritt), e-post og telefon. Kjøperen må fylle inn minst én av e-post og telefon, og krysse av for at megler kan kontakte dem.
- Under knappen står TrygghetsBoksen: det er uforpliktende å spørre, og opplysningene går bare til megler, ikke til chatboten.
- Når spørsmålet er sendt, tegnes en hake i en sirkel (`match-100` og `match-600`, som TrygghetsBoksen), og kjøperen får en referanse. Vi bruker ikke emoji, fordi ikonene ellers er linjeikoner (kapittel 6).
- Feilmeldinger vises i `sun-100` over knappen, på norsk.
- Prototype: `POST /api/megler` sjekker skjemaet og tar vare på henvendelsen i minnet til serveren starter på nytt. Den sendes ikke til en ekte megler, og personopplysningene skrives ikke til loggen. [FYLL INN: hvordan henvendelsene skal nå megleren hos EIER AS i en ekte løsning]
- Komponenten ligger i `src/components/MeglerSkjema/`.

### Visning («Meld deg på visning»)

- Siden `/visning?enhet=L0302`. Knappen «Meld deg på visning» er hovedknappen på boligsiden når boligen er ledig, og «Snakk med megler» blir sekundærknapp. Solgte og reserverte boliger har ingen visning.
- Til venstre står boligen med bilde og totalpris, og at visningen er i visningsleiligheten fordi boligene ikke er ferdige.
- Visningstidene er store valgkort (regel 5) med dag, klokkeslett og ledige plasser («Bare 3 plasser igjen», «Fullt»). Antall personer velges med chips.
- Kjøperen fyller inn navn og e-post eller telefon (minst én), og godtar at megler kan kontakte dem. Samme feltoppsett og feilmeldinger som i MeglerSkjema.
- Etter påmelding tegnes haken inn i en sirkel, med når, hvor, bolig og referanse. «Legg i kalenderen» lager en kalenderfil (.ics) i nettleseren.
- «Be om en privat visning» går til `/megler` med spørsmålet fylt inn.
- Tidene er fiktive: søndager 13.00–14.00 og tirsdager 17.30–18.30 de neste to ukene, 20 plasser hver. De regnes ut i `Visningstider.java`, og påmeldingene lagres bare i minnet (`POST /api/visning`). [FYLL INN: ekte visningstider og sted fra megleren]

### Kjøpsstegene («Slik fungerer det»)

Forsiden lover fire steg, og hvert steg finnes i løsningen:

1. **Du får beskjed:** `VarselBoks` under stegene på forsiden. E-post eller telefon (minst én) og samtykke, sendes til `POST /api/varsel`.
2. **Svar på tre spørsmål:** `/sporsmal` med chips, uten innlogging.
3. **Se og sammenlign:** fasaden på `/treff` lyser opp boligene som passer, og `Sammenligning` på `/favoritter` viser bare det som skiller dem.
4. **Ranger og send:** pilene på kortene i `/favoritter` setter rekkefølgen (lagres i favorittlisten). `SendValg` sender maks fem ledige eller reserverte boliger til `POST /api/valg`, og `/bekreftelse` viser kvitteringen. Solgte boliger tas ikke med.

Varsler og valg lagres bare i minnet i prototypen, og navn og kontaktinfo lagres ikke i nettleseren. [FYLL INN: frist for å sende valget, og hvordan EIER AS fordeler boligene når flere har samme førstevalg]

### Beliggenhet

- Seksjon på boligsiden under «Sol og utsikt».
- Øverst står adressen med en kartnål, for eksempel «Dalveien 12, Dalen, oppgang A, leilighet H0302». Leilighetene får bruksenhetsnummer som på ekte norske leiligheter (H + etasje + nummer). Adressene er fiktive. [FYLL INN: ekte adresse fra EIER AS]
- «Hvor i prosjektet ligger boligen» er en isometrisk 3D-tegning av prosjektet (komponenten `Prosjekt3D`), se under.
- Ved siden av står de fire nærmeste stedene (buss, dagligvare, barnehage og skole) med gangtid fra døra til boligen. Trykker kjøperen på et av dem, vises fotsporene på nabolagskartet under, fra døra til akkurat denne boligen.
- Lenken «Se hele nabolaget med buss- og togtider» går til `/nabolaget?enhet=` med boligen, så nabolagssiden husker den.
- Komponenten ligger i `src/components/Beliggenhet/`, og adressene regnes ut i `adresseFor()` i `src/nabolag.js`.

### Prosjekt3D

- Isometrisk 3D-tegning av prosjektet i SVG, sett fra sørøst. Byggene står på samme plass som i nabolagskartet, så de to visningene henger sammen. Illustrasjon, ikke tegninger fra arkitekten.
- Etasjevelger til høyre, som i en heis: 4, 3, 2, 1 og «Alle». En prikk viser etasjen boligen ligger i. På mobil ligger knappene på rad under tegningen.
- Velger kjøperen en etasje, forsvinner etasjene over (et stiplet omriss viser hvor de er), og leilighetene i etasjen vises ovenfra som rom med lave vegger. Etasjen synker på plass med en kort animasjon.
- «Alle» viser hele bygget, og hver leilighet er et vindusfelt på sørveggen.
- Farger: boligen kjøperen ser på er `fjord-900` med kartnål, ledige er hvite, reserverte `bar-neutral` og solgte `sold`. Ingen grønn eller oransje. Forklaringen står under tegningen, sammen med en linje som «3. etasje: 4 ledige, 1 reservert, 1 solgt».
- Hver leilighet og hvert hus er en lenke til boligsiden og kan brukes med tastaturet. Tegningen har en beskrivelse for skjermlesere.
- Komponenten ligger i `src/components/Prosjekt3D/`. [FYLL INN: ekte plassering av leilighetene fra plantegningene til EIER AS]

### 3D-modell (ProsjektModell)

- Ekte 3D-modell av prosjektet laget med three.js (`@react-three/fiber` og `@react-three/drei`). Kjøperen kan dra for å snu og scrolle eller knipe for å zoome. Illustrasjon, ikke tegninger fra arkitekten.
- Én felles modell (`src/components/Prosjekt3D/ProsjektModell.jsx`) brukes på forsiden, treffsiden, boligsiden og i nabolaget, så prosjektet ser likt ut overalt.
- Overalt står en bryter «Tegning | 3D» i samme stil som `Kartbytte`. Tegningen vi hadde er alltid standard. 3D lastes først når kjøperen trykker, og virker ikke 3D, vises tegningen med en kort beskjed.
- Farger: ledig er `white`, reservert `fjord-100` med kant i `fjord-500`, solgt `sold`, passer deg `match-600`, og boligen kjøperen ser på er `fjord-900` med kartnål. Byggene er `fjord-700` med tak i `fjord-900`. Trær er i fjordfarger, fordi grønt bare brukes for «passer deg». Fargene hentes fra `tokens.css`.
- På treffsiden markerer et trykk på en bolig kortet i listen. På boligsiden går et trykk til boligen.
- Modellen lages fra `boliger.csv`: leilighetsbygget får så mange etasjer og leiligheter som filen har, og nye hus settes automatisk ved siden av det siste huset av samme type. Tegningene (`Prosjekt3D` og nabolagskartet) har plassene skrevet inn for hånd og må oppdateres selv.
- Etasjevelgeren finnes bare i tegningen. I 3D står det «Vil du se én etasje ovenfra, velg Tegning».
### Nabolagskart

- Illustrert kart over nabolaget på siden `/nabolaget` og på boligsiden, tegnet i SVG som en situasjonsplan. Det er merket «Illustrasjon, ikke ekte kart».
- Kartet viser hvert bygg i prosjektet for seg (leilighetsbygget med oppgang A og B, rekkehusene, tomannsboligen og eneboligene), med en svak skygge som gir litt dybde. Veiene har stiplet midtlinje og gangfelt der gangveien krysser.
- Skog, park og bekk tegnes i `fjord-100`, fordi grønt bare brukes til match og «Bedre».
- Når en bolig er valgt, er bygget fylt med `fjord-900`, og en kartnål med «Du er her» står ved døra.
- Hvert sted er en knapp med et linjeikon. Trykker kjøperen på et sted, vises gangveien fra døra til boligen som fotspor som dukker opp ett etter ett, venstre og høyre fot om hverandre. Uten valgt bolig starter ruten midt i prosjektet.
- `/nabolaget?enhet=L0302` husker boligen. Øverst står «Du ser nabolaget fra L0302» med adressen og en knapp tilbake til boligen.
- Under «Gangtid fra» velger kjøperen mellom «Hele prosjektet», boligen fra lenken og favorittene sine. Adressen i nettleseren følger valget, så siden kan deles.
- Panelet ved siden av viser gangtid og meter, tid med bil, og for buss og tog de neste avgangene («6 min», så klokkeslett). Rutetidene er eksempler.
- Faste valg over kartet: «Alt», «Barnefamilie», «Pendler», «Tur og natur» og «Hverdag». Et valg demper stedene som betyr minst for den gruppen, og sorterer listen.
- På mobil holder kartet en lesbar størrelse og kan dras sidelengs. Det starter midt i kartet, der boligene ligger.
- Alle steder, navn, avstander og rutetider er fiktive og ligger i `src/nabolag.js`. Gangtiden regnes ut fra lengden på ruten fra døra (1 kartenhet er 2 meter, 80 meter i minuttet). [FYLL INN: ekte steder, avstander og rutetider fra EIER AS når adressen er kjent]
- Kartet vises som standard i isometrisk 3D (`Nabolagskart3D`), i samme stil som Prosjekt3D: en modellplate med kant, bygg i høyden med saltak eller flatt tak, trær i skogen og parken, og prosjektbyggene i fjord-farger. Stedene svever over byggene sine på en tynn stang, så de er lette å treffe. Fotsporene har en hvit kant, så de synes også over mørke tak.
- - En bryter over kartet bytter mellom «3D» (3D-tegningen), «Flatt kart» og «3D-modell». 3D-modellen er hele nabolaget i ekte 3D (`NabolagModell`), med prosjektet fra `ProsjektModell` i midten. Stedene er knapper som svever over byggene, og fotsporene dukker opp ett etter ett. Alle tre bruker de samme stedene, rutene og gangtidene. Bryteren ligger i `Kartvisning`.
- Komponentene ligger i `src/components/Nabolagskart/`.

### TrygghetsBoks

- `match-100`-flate med skjoldikon og tekst i `match-ink`.
- Første setning er i fet skrift, for eksempel «**Helt uforpliktende.** Du binder deg ikke til noe.»
- Står ved alle knapper for visning, interesse og innsending.

### Header

- Til venstre: logo med «E» og prosjektnavnet.
- I midten: lenkene «Boligene», «Nabolaget» (siden `/nabolaget`) og «Slik kjøper du nybygg».
- Til høyre: «Favoritter» med antall, og knappen «Snakk med megler».
- Står på alle sider.

## 8. Skjermer

| # | Skjerm | Side i React | Hva er nytt sammenlignet med prototypen |
|---|---|---|---|
| 1 | Annonse | – (bilde til sosiale medier) | Ryddigere bilde, tydelige nøkkeltall og én knapp |
| 2 | Forside og tre spørsmål | `Landingsside` og `TreSporsmal` (adressen `/sporsmal`) | Fremdriftslinje, tydelige chips, trygghetslinje nederst |
| 3 | Boliger som passer | `Treff` (adressen `/treff`) | Klikkbar 3D-fasade (`Prosjekt3D`) der boligene som passer lyser grønt. Trykk i fasaden markerer kortet i listen, og «Vis i fasaden» på kortet markerer boligen i fasaden |
| 4 | Bolig B-302 | `Bolig` (adressen `/bolig/L0302`) | Totalpris øverst, sol med faste tidspunkter, megler-kort, bildegalleri |
| 5 | Spør om boligen | `Chat` (panel på alle sider) | Kilde på hvert svar, «Når binder du deg?», «Send til megler». Svarene lages av AI ut fra boligdataene |
| 6 | Anbefalt for deg | `Anbefalt` | Tre kort med begrunnelse og forklaring av match-prosenten |
| 7 | Favoritter og visning | `Favoritter` (adressen `/favoritter`) | **Ny sammenligning** (`Sammenligning`): maks fem rader, «Bare forskjeller», stolper og «Bedre». **Rangering:** «1. valg», «2. valg» med piler opp og ned. **Send valget** (`SendValg`) |
| 8 | Bekreftelse | `Bekreftelse` (adressen `/bekreftelse`) | Hake som tegnes inn, prioriteringen som ble sendt, referanse og «Hva skjer nå?» i tre steg |

**Plassholdere som må fylles inn fra salgsoppgaven:** svar om parkering og felleskostnader, ekte plantegninger og bilder. Boligene på nettsiden kommer fra `boliger.csv`.

Bildene i `frontend/public/bilder/boliger/` og `frontend/public/bilder/nabolag/` er AI-genererte illustrasjoner. Hver boligtype har ett hovedbilde, og galleriet på boligsiden har i tillegg bilder av rom og uteareal som deles mellom boliger av samme slag. Leiligheter av samme type deler bilde. Bildene er merket «Illustrasjon» på siden og skal byttes ut med ekte bilder fra salgsoppgaven.

Boligsiden (skjerm 4) har bildegalleriet, faktaene, sol og utsikt og beliggenheten til venstre, og et kort med totalpris, prisdelene, «Lagre», «Spør om denne boligen», «Meld deg på visning» og «Snakk med megler» til høyre. Kortet følger med når man blar. Sol vises som tre faste tidspunkter (morgen, ettermiddag og kveld), regnet ut fra himmelretningen. Har kjøperen svart på de tre spørsmålene, vises også match-prosenten og grunnene. På mobil kommer bildene først, så kortet med totalpris.

### Bevegelse

- Sidene bytter med en kort overgang: den gamle siden toner ut, og den nye glir inn nedenfra.
- På `TreSporsmal` glir neste spørsmål inn fra høyre, og forrige fra venstre. Fremdriftslinjen fylles gradvis.
- Kortene på `Treff` og `Favoritter` glir inn ett etter ett, og match-stolpen fylles opp.
- I galleriet glir neste bilde inn fra høyre, og forrige fra venstre.
- Chatpanelet glir opp fra knappen, og hver ny melding toner inn. Tre prikker viser at svaret skrives.
- Når et spørsmål er sendt til megler, tegnes sirkelen og så haken.
- På nabolagskartet dukker fotsporene opp ett etter ett fra boligene til stedet kjøperen har valgt.
- Har brukeren slått av animasjoner i operativsystemet, vises alt uten bevegelse.

## 9. Tilgjengelighet

- Tekst har minst 4,5:1 kontrast mot bakgrunnen.
- Klikkbare flater er minst 44 × 44 px.
- Bruk ekte `<button>`, `<a>`, `<input>` og `<label>`. Aldri `onClick` på en `<div>`.
- Farger som skal skilles, skiller seg også i lyshet, ikke bare i fargetone.
- Siden skal fungere på mobil, fordi mange kommer fra Instagram og Finn. Menyen og kolonnene brytes under hverandre på smal skjerm. 
- 3D-visningene er et tillegg, aldri det eneste. Tegningene, listene og tekstene viser det samme og fungerer med tastatur. Stedene i 3D-modellen av nabolaget er ekte knapper.

## 10. Språk og tone

- Norsk bokmål, du-form og korte setninger.
- Knapper sier hva som skjer: «Meld meg på visning», ikke «Send inn».
- Unngå meglerspråk. Skriv «totalpris med omkostninger», ikke «totalkostnad inkl. omk.».
- Si alltid hvor et tall kommer fra, for eksempel «Kilde: salgsoppgave, side 4».

## 11. Lenker

- **Figma-prototype fra design-sprinten:** https://www.figma.com/proto/f9bNQQrFzNVeLW0QfJ3fzo/Figma-prototype


