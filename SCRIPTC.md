# CSV naar Excel omzetten met scriptc

Zet een CSV- of TSV-bestand om naar een XLSX-werkblad met kolomkoppen en filters. Het programma `kantoor-xlsx` werkt lokaal en heeft na het uitpakken geen Node.js, npm, account of cloudverbinding nodig.

## Downloaden en gebruiken

[Linux x86-64 downloaden](https://github.com/Jasonmohab-ali/gratis-spreadsheet/releases/download/v0.2.0/kantoor-xlsx-linux-x64.tar.gz) · [SHA-256 ophalen](https://github.com/Jasonmohab-ali/gratis-spreadsheet/releases/download/v0.2.0/kantoor-xlsx-linux-x64.sha256) · [Broncode](https://github.com/Jasonmohab-ali/gratis-spreadsheet/tree/v0.2.0/mcp/scriptc)

Deze versie is gebouwd voor Linux op x86-64 met glibc. De tests zijn uitgevoerd op Pop!_OS 24.04 LTS. Sla beide bestanden op in dezelfde map en open daar een terminal.

```sh
sha256sum -c kantoor-xlsx-linux-x64.sha256
tar -xzf kantoor-xlsx-linux-x64.tar.gz
cd kantoor-xlsx-linux-x64
./kantoor-xlsx voorbeeld.csv Buurtmarkt.xlsx
```

De grafische app kan deze invoer rechtstreeks openen. Kies **XLSX of CSV openen**. In het [Linux-pakket](https://github.com/Jasonmohab-ali/gratis-spreadsheet/releases/latest/download/gratis-spreadsheet.deb) zit ook het commando `kantoor-xlsx`. Je kunt het losse programma in een eigen map uitpakken en zonder installatie gebruiken.

## Invoer

Gebruik UTF-8. Het voorbeeld in het archief heet [voorbeeld.csv](mcp/scriptc/voorbeeld.csv).

```text
Naam;Bedrag
Buurtmarkt;12,50
"De ""Wijk""";3,75
=2+2;0
```

De eerste regel bevat de kolomnamen. Gebruik steeds hetzelfde aantal velden. De eerste regel bepaalt het scheidingsteken. Gebruik een puntkomma bij Nederlandse bedragen zoals `15,50`. Een tab of komma kan ook. Zet een veld met een scheidingsteken of regeleinde tussen dubbele aanhalingstekens. Schrijf `""` voor een dubbel aanhalingsteken binnen een geciteerd veld.

De omzetter zet korte decimale getallen om naar getallen. Codes met voorloopnullen, geciteerde waarden, lange nummers en tekst die begint met `=` blijven tekst. De grens is 10.000 rijen, 256 kolommen en 60.000 cellen in totaal.

Je mag maximaal 256 KiB tekst gebruiken. Geef een nieuwe uitvoernaam op. Met `-` lees je uit de standaardinvoer of schrijf je naar de standaarduitvoer. In dat laatste geval kiest de shell wat er met de uitvoer gebeurt. Gebruik een bestandsnaam als de omzetter moet controleren of de naam vrij is.

## Zelf bouwen vanuit de broncode

Gebruik een kopie van de repository of het [MCP-bronpakket](https://github.com/Jasonmohab-ali/gratis-spreadsheet/releases/download/v0.2.0/gratis-spreadsheet-mcp.tar.gz). Op Ubuntu heb je Node.js 24, npm, Clang en de gebruikelijke C-ontwikkelbestanden nodig voor de bouw. Werk vanuit de hoofdmap met `MCP.md`.

```sh
npm ci --prefix mcp/scriptc --include=dev --include=optional --ignore-scripts
npm run typecheck --prefix mcp/scriptc
npm run coverage --prefix mcp/scriptc
npm run build --prefix mcp/scriptc
npm test --prefix mcp/scriptc
mcp/scriptc/dist/kantoor-xlsx --help
```

[scriptc 0.6.0](https://github.com/vercel-labs/scriptc/tree/v0.6.0) compileert de TypeScript-code met `--tier static-only` en `--node-islands off`. In `mcp/scriptc/dist` staan de executable en de licentieteksten van de runtime. De tests vergelijken de uitvoer van TypeScript en het native programma.

## Gebruik met de editor en MCP

De webapp en de grafische Linux-app voeren dezelfde omzetter uit in hun lokale webweergave. De Linux-app gebruikt [Vercel Labs Native](https://github.com/vercel-labs/native). De commandoregelversie is naar machinecode gecompileerd. In het geïnstalleerde Linux-pakket werkt ook `gratis-spreadsheet --omzetten voorbeeld.csv Buurtmarkt.xlsx` als het invoerbestand in de huidige map staat.

De [xmcp-server](MCP.md) blijft onder Node.js 24 draaien. Na de bouw vindt de functie `xlsx_van_csv` het native programma automatisch in `mcp/scriptc/dist`. De server geeft alleen de invoertekst door en bewaart de resulterende bytes onder een nieuwe naam in de gekozen werkmap. Als de executable ontbreekt, gebruikt de server dezelfde TypeScript-bron. Kijk in het antwoord bij `omzetter` of `scriptc` of `TypeScript` is gebruikt.
