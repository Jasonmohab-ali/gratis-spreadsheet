<div align="center">

# Gratis Spreadsheet (Excel-alternatief)

**Maak gratis een spreadsheet in het Nederlands. Bereken je maandbudget met formules en open of download Excel-bestanden zonder account.**

[![Toegankelijkheidsbeleid](https://github.com/Jasonmohab-ali/gratis-spreadsheet/actions/workflows/accessibility-policy.yml/badge.svg)](https://github.com/Jasonmohab-ali/gratis-spreadsheet/actions/workflows/accessibility-policy.yml)
[![Versie op GitHub](https://img.shields.io/github/v/release/Jasonmohab-ali/gratis-spreadsheet?label=versie&color=035b96)](https://github.com/Jasonmohab-ali/gratis-spreadsheet/releases)
![Next.js 16](https://img.shields.io/badge/Next.js-16-1d2532?logo=nextdotjs)
![Linux voor x86-64](https://img.shields.io/badge/Linux-amd64-415370?logo=linux&logoColor=white)
[![Licentie AGPL-3.0-only](https://img.shields.io/badge/licentie-AGPL--3.0--only-0f7151)](LICENSE)

<a href="https://gratis-spreadsheet.vercel.app"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/images/voorbeeld.png"><img src="docs/images/demo.gif" width="820" alt="De maandbegroting openen, het bedrag voor boodschappen wijzigen en het bijgewerkte rekenblad bewaren."></picture></a>

[Open de webapp](https://gratis-spreadsheet.vercel.app) &nbsp; [Linux downloaden](https://github.com/Jasonmohab-ali/gratis-spreadsheet/releases/latest/download/gratis-spreadsheet.deb) &nbsp; [Snelstart](#snelstart) &nbsp; [Lokale MCP-server](MCP.md) &nbsp; [Zelf bouwen](#zelf-bouwen) &nbsp; [Veelgestelde vragen](#veelgestelde-vragen) &nbsp; [Stilstaand beeld](docs/images/voorbeeld.png)

</div>

## Snelstart

1. [Open Gratis Spreadsheet](https://gratis-spreadsheet.vercel.app) en kies **Maandbegroting** om de editor te proberen. Je kunt ook het [voorbeeldbestand](frontend/public/voorbeeld.xlsx) downloaden.
2. Druk na je bewerking op **Ctrl+S**. De app bewaart een lokale kopie bij **Mijn bestanden**.
3. Klik naast het bestand op de downloadknop om een eigen XLSX-bestand te bewaren. Je oorspronkelijke bestand op schijf blijft intact.

## Voorbeeld

Open **Maandbegroting** en vul in cel **C4** het bedrag **250** in. Na Enter verandert het verschil met het begrote bedrag van € 21,50 naar € 50,00. Het totaal van de uitgaven verandert mee.

| Wat wil je doen? | Waar vind je het? |
| --- | --- |
| Een Excel-bestand bewerken | Kies **XLSX openen** of sleep een .xlsx-bestand op de startpagina. |
| Waarden vergelijken | Typ `=B4-C4` in een lege cel en druk op Enter. |
| Een tabel of grafiek maken | Selecteer de gegevens en open **Invoegen**. |
| Een tekstbestand met kolommen gebruiken | Open in het rekenblad **Bestand → Importeren** en kies je CSV. |

## Offline werken en installeren

- **Browser** — open de webapp met internet en wacht op **Offline beschikbaar**. Je kunt daarna in hetzelfde browserprofiel doorwerken. Als je browser installatie ondersteunt, vind je die optie in het browsermenu.
- **Linux** — download het [Debian-pakket voor Ubuntu 24.04 op x86-64](https://github.com/Jasonmohab-ali/gratis-spreadsheet/releases/latest/download/gratis-spreadsheet.deb). Open het in de softwarebeheerder of gebruik `sudo apt install ./gratis-spreadsheet.deb` vanuit de downloadmap. De pakketbeheerder kan internet nodig hebben om GTK 4 en WebKitGTK 6 te installeren.
- **Reservekopie** — bewaar belangrijke bestanden ook buiten de app. Browsergegevens wissen, privévensters sluiten of een profiel verwijderen kan lokale bestanden wissen. Het Linux-programma en de webapp hebben elk hun eigen opslag.

## Waar blijven je bestanden?

De startpagina gebruikt Next.js. De editor opent een werkkopie in de lokale IndexedDB-database. Je hebt geen account, API-sleutel of opslagprovider nodig. De gehoste versie haalt bij het laden de programmacode bij Vercel op. Je kunt de webapp ook zelf hosten.

```mermaid
flowchart LR
    A["Eigen XLSX of voorbeeld"] --> B["Lokale editor"]
    B -->|Opslaan| C["IndexedDB op dit apparaat"]
    C -->|Opnieuw openen| B
    C -->|Downloaden| D["Eigen XLSX-kopie"]
```

## CSV naar Excel omzetten

Zet een CSV- of TSV-bestand om naar een XLSX-werkblad met kolomkoppen en filters. In de app kies je **XLSX of CSV openen**. Het losse Linux-programma `kantoor-xlsx` is met [scriptc](https://scriptc.dev/) gecompileerd. Het draait zonder Node.js.

[Voorbeeld en bouwinstructies](SCRIPTC.md) · [Linux x86-64 zonder installatie](https://github.com/Jasonmohab-ali/gratis-spreadsheet/releases/download/v0.2.0/kantoor-xlsx-linux-x64.tar.gz) · [SHA-256](https://github.com/Jasonmohab-ali/gratis-spreadsheet/releases/download/v0.2.0/kantoor-xlsx-linux-x64.sha256)

## Lokale MCP-server met xmcp

Maak XLSX-bestanden, lees een celbereik en werk bedragen of formules bij in een kopie. Je kiest zelf een werkmap. Bewerkingen leveren een nieuw bestand op. De server heeft geen toegang nodig tot de opslag van je browser.

> Maak een begroting met huur en energie, bereken het totaal en lees de uitkomst uit B4 terug.

[Installatie en voorbeelden](MCP.md) · [MCP-bronpakket](https://github.com/Jasonmohab-ali/gratis-spreadsheet/releases/download/v0.2.0/gratis-spreadsheet-mcp.tar.gz) · [xmcp](https://xmcp.dev/)

## Zelf bouwen

Gebruik Node.js 22.12 of nieuwer, npm en Python 3. Voor het ophalen van de pakketten is internet nodig. De app werkt vanaf de hoofdmap van een eigen webadres.

```sh
git clone https://github.com/Jasonmohab-ali/gratis-spreadsheet.git
cd gratis-spreadsheet
npm ci --prefix editor
npm ci --prefix frontend
npm run build --prefix frontend
python3 -m http.server 3000 --bind 127.0.0.1 --directory frontend/out
```

Open [de lokale webapp](http://127.0.0.1:3000). Publiceer voor eigen hosting alleen de inhoud van `frontend/out`. Gebruik buiten localhost HTTPS voor offline installatie. Een andere hostnaam of poort heeft een eigen bestandslijst.

<details>
<summary>Linux-pakket met Vercel Labs Native bouwen</summary>

Gebruik Node.js 24, Clang, Zig 0.16.0, Git, pkg-config, patch, patchelf, binutils, dpkg-dev en de ontwikkelpakketten voor GTK 4 en WebKitGTK 6. Voer dit vanuit de projectmap uit na de webbuild.

```sh
git clone https://github.com/vercel-labs/native.git ../native
git -C ../native checkout 4d47c2cfcd256e7835a31342058cb321d5c75217
export NATIVE_SDK_PATH="$(cd ../native && pwd)"
zig build test -Dnative-sdk-path="$NATIVE_SDK_PATH"
./linux.sh --reuse-web
```

Het resultaat staat in `zig-out/gratis-spreadsheet.deb`. [linux.sh](linux.sh) past de lokale downloadfunctie toe op een tijdelijke kopie van de SDK. Op Linux komen exports in de downloadmap terecht.

</details>

<details>
<summary>Tests en kwaliteitscontroles uitvoeren</summary>

```sh
npm test --prefix frontend
npm run typecheck --prefix frontend
npm run lint --prefix frontend
npm test --prefix editor -- --maxWorkers=2
cd frontend
npx playwright install chromium
npm run test:browser
```

De browsertests gebruiken de eerder gebouwde statische app. Met `CHROME_BIN` kun je het pad naar een geïnstalleerde Chromium-binary kiezen. De tests controleren onder meer de inhoud van een gedownloade bewerking en de werking zonder netwerk.

</details>

## Status en beperkingen

Versie **0.2.0** voegt lokale bestandsconversie toe. De Nederlandse hoofdinterface is beschikbaar. In gespecialiseerde vensters, foutmeldingen en hulpteksten kunnen nog Engelse of onhandig vertaalde termen staan. De startpagina accepteert één XLSX-bestand per keer tot 100 MiB.

Het primaire bestandsformaat is XLSX. Controleer bij complexe werkmappen de formules en grafieken na export. Ga er bij werkmappen met macro’s of externe datakoppelingen niet van uit dat die functies behouden blijven.

De [toegankelijkheidsafspraken](ACCESSIBILITY.md) en [testnotities](A11Y-DECISIONS.md) beschrijven de gecontroleerde schermen en openstaande handmatige controles.

## Veelgestelde vragen

<details>
<summary>Moet Excel geïnstalleerd zijn?</summary>

Nee. De app rekent zelf op je apparaat. Je kunt een XLSX-bestand downloaden om het later in een ander spreadsheetprogramma te openen.

</details>

<details>
<summary>Kan ik op een ander apparaat verder werken?</summary>

Download het bestand, zet het op het andere apparaat en open het daar opnieuw. Er is geen automatische synchronisatie.

</details>

<details>
<summary>Is Gratis Spreadsheet gratis?</summary>

Ja. Je kunt de app gebruiken en zelf hosten zonder abonnement. Bij verspreiding en aanpassingen gelden de voorwaarden in [LICENSE](LICENSE).

</details>

## Bijdragen en herkomst

Meld een probleem via [GitHub Issues](https://github.com/Jasonmohab-ali/gratis-spreadsheet/issues). Vermeld de browserversie, de stappen en wat je verwachtte. Voeg bij voorkeur een klein zelfgemaakt voorbeeld zonder persoonsgegevens toe.

De editor is een Nederlandse bewerking van [HeyPuter/everything · spreadsheet](https://github.com/HeyPuter/everything/tree/29453aee8ca22aa6128d7eb7a5e91353de000631/src/spreadsheet) van Puter Technologies Inc. en bijdragers. De desktopbasis komt uit [Vercel Labs Native](https://github.com/vercel-labs/native/tree/4d47c2cfcd256e7835a31342058cb321d5c75217/examples/next). De [bronvermelding](NOTICE.md) beschrijft de aanpassingen, [AGPL-3.0-only](LICENSE) en [Apache-2.0](LICENSE-NATIVE).

Bekijk ook [de gratis alternatieven voor Microsoft Office en Adobe Acrobat](https://github.com/Jasonmohab-ali/open-source-nederland).

## Made by

[Jason Mohab-Ali](https://jasonmohabali.nl) · [AI Buildprint](https://aibuildprint.nl/gratis) · [Geef dit project een ster op GitHub](https://github.com/Jasonmohab-ali/gratis-spreadsheet)

<a href="https://jasonmohabali.nl"><img src="docs/images/buttons/website.gif" height="44" alt="Website van Jason Mohab-Ali"></a>
<a href="https://www.youtube.com/@jasonmohabali"><img src="docs/images/buttons/youtube.gif" height="44" alt="YouTube"></a>
<a href="https://www.instagram.com/jasonmohabali/"><img src="docs/images/buttons/instagram.gif" height="44" alt="Instagram"></a>
<a href="https://www.linkedin.com/in/jasonmohab-ali/"><img src="docs/images/buttons/linkedin.gif" height="44" alt="LinkedIn"></a>
<a href="https://www.tiktok.com/@jason.mohabali"><img src="docs/images/buttons/tiktok.gif" height="44" alt="TikTok"></a>
<a href="https://www.threads.com/@jasonmohabali"><img src="docs/images/buttons/threads.gif" height="44" alt="Threads"></a>
<a href="https://aibuildprint.nl"><img src="docs/images/buttons/ai-buildprint.gif" height="44" alt="AI Buildprint"></a>
<a href="https://github.com/Jasonmohab-ali/gratis-spreadsheet"><img src="docs/images/buttons/star.gif" height="44" alt="Geef dit project een ster op GitHub"></a>

De acht knoppen komen uit [Prestige Player](https://github.com/Jasonmohab-ali/prestige-player) en vallen onder de [MIT-licentie](docs/images/buttons/LICENSE).

<!-- jason-projects:start -->

## Meer projecten van Jason Mohab-Ali

| [AI Buildprint](https://aibuildprint.nl) | [Prestige Player](https://github.com/Jasonmohab-ali/prestige-player) |
| :---: | :---: |
| <a href="https://aibuildprint.nl"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/ai-buildprint.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/ai-buildprint.gif" alt="Volg een offerteaanvraag van invoer via controle naar resultaat." width="420"></picture></a> | <a href="https://github.com/Jasonmohab-ali/prestige-player"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/prestige-player.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/prestige-player/1c5632268c1dbc83f652e33fc093d13f0b641ff3/docs/images/demo.gif" alt="Zoek een woord in de ondertiteling, kies een hoofdstuk en wissel van spelerstijl." width="420"></picture></a> |

| [AI Buildprint Studio](https://studio.aibuildprint.nl) | [AI Buildprint Agent](https://agent.aibuildprint.nl) |
| :---: | :---: |
| <a href="https://studio.aibuildprint.nl"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/studio.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/studio.gif" alt="Kies een offertetool en bekijk de voorbeeldapps van Studio." width="420"></picture></a> | <a href="https://agent.aibuildprint.nl"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/agent.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/agent.gif" alt="Wissel tussen een conceptmail, een afspraak en een offerte." width="420"></picture></a> |

| [AI Buildprint MCP’s](https://aibuildprint.nl/gratis/mcp) | [Jason Mohab-Ali](https://jasonmohabali.nl) |
| :---: | :---: |
| <a href="https://aibuildprint.nl/gratis/mcp"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/mcp.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/mcp.gif" alt="Bekijk de uitleg over MCP-servers en de verwijzing naar Notion." width="420"></picture></a> | <a href="https://jasonmohabali.nl"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/jason.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/jason.gif" alt="Open de menu’s Software en Cases op de website van Jason." width="420"></picture></a> |

| [Servicedesk](https://jasonmohabali.dev) | [SEOs.studio](https://seos.studio) |
| :---: | :---: |
| <a href="https://jasonmohabali.dev"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/servicedesk.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/servicedesk.gif" alt="Kies automatisering en bekijk de vraag over de gewenste startdatum." width="420"></picture></a> | <a href="https://seos.studio"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/seos.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/seos.gif" alt="Bekijk de voorbeeldscore van een homepage en de bijbehorende controles." width="420"></picture></a> |

| [FirstReply.nl](https://firstreply.nl) | [1Creation.app](https://1creation.app) |
| :---: | :---: |
| <a href="https://firstreply.nl"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/firstreply.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/firstreply.gif" alt="Bekijk de voorbeeldinbox met gesprekken en klantgegevens." width="420"></picture></a> | <a href="https://1creation.app"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/1creation.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/1creation.gif" alt="Bekijk de voorbeeldpagina en de onderdelen van de werkruimte." width="420"></picture></a> |

[Prestige Player](https://github.com/Jasonmohab-ali/prestige-player) · [Big Buck Bunny](https://peach.blender.org/) © Blender Foundation · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)

<!-- jason-projects:end -->
