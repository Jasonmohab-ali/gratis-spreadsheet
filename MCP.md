# Gratis Spreadsheet met MCP (Excel-alternatief)

Maak XLSX-bestanden, lees een celbereik en werk bedragen of formules bij in een kopie. De server gebruikt [xmcp](https://xmcp.dev/) en het Model Context Protocol via de standaardinvoer en -uitvoer van een lokaal proces. Je hebt geen API-sleutel of serverabonnement nodig. De MCP-server start geen webserver. Je kiest zelf je AI-client.

## Installatie

Gebruik Node.js 24 met npm. [Download het bronpakket](https://github.com/Jasonmohab-ali/gratis-spreadsheet/releases/download/v0.2.0/gratis-spreadsheet-mcp.tar.gz) en pak het uit. In [de release](https://github.com/Jasonmohab-ali/gratis-spreadsheet/releases/tag/v0.2.0) staat ook een SHA-256-controlebestand. Dezelfde instructies werken vanuit [de volledige repository](https://github.com/Jasonmohab-ali/gratis-spreadsheet). Voer de opdrachten uit in de uitgepakte hoofdmap, waar `MCP.md` staat.

```sh
npm ci --prefix editor --include=dev --ignore-scripts
npm ci --prefix mcp --include=dev --ignore-scripts
npm run build --prefix mcp
npm test --prefix mcp
```

npm downloadt de vastgelegde afhankelijkheden tijdens de installatie. Daarna werkt de server lokaal. Gebruik bij een bestaande checkout een aparte kopie als je de geïnstalleerde ontwikkelpakketten wilt behouden. `npm ci` vervangt de bijbehorende map `node_modules`.

## Koppelen aan een AI-client

Maak een lege werkmap of gebruik een eigen map. Dit voorbeeld gebruikt een Linux-shell. Het hulpscript toont de configuratie en wijzigt je instellingen niet.

```sh
mkdir -p "$HOME/Gratis-Kantoor"
node mcp/koppelen.mjs "$HOME/Gratis-Kantoor"
node mcp/koppelen.mjs --codex "$HOME/Gratis-Kantoor"
```

Gebruik de JSON-uitvoer voor een client die `mcpServers` leest. Voeg de vermelding toe aan je bestaande lijst. Voor Codex geeft de optie `--codex` een TOML-fragment voor `config.toml`. Neem alleen het gewenste fragment over. De client start [start.mjs](mcp/start.mjs) met het absolute pad naar Node. Maak het fragment opnieuw als je de software verplaatst of van Node-installatie wisselt. Je kunt het meegeleverde voorbeeld uit `frontend/public/voorbeeld.xlsx` in je werkmap zetten om het lezen te proberen.

## Voorbeeld

> Maak een begroting met huur en energie, bereken het totaal en lees de uitkomst uit B4 terug.

Een aanroep van `xlsx_maken` gebruikt deze invoer.

```json
{
  "bestand": "Begroting.xlsx",
  "blad": "Kosten",
  "rijen": [
    [
      "Post",
      "Euro"
    ],
    [
      "Huur",
      950
    ],
    [
      "Energie",
      125.5
    ],
    [
      "Totaal",
      {
        "formule": "=SOM(B2:B3)"
      }
    ]
  ]
}
```

## Native omzetter met scriptc

Gebruik `xlsx_van_csv` voor tekst die je rechtstreeks in de aanvraag meegeeft. Een tabel met gelijke aantallen velden. Gebruik puntkomma, komma of tab als scheidingsteken. Zet velden met scheidingstekens tussen dubbele aanhalingstekens. Geef maximaal 16.000 tekens mee. De uitvoer krijgt een nieuwe naam.

```json
{
  "bron": "Naam;Bedrag\nBuurtmarkt;12,50\n\"De \"\"Wijk\"\"\";3,75\n=2+2;0",
  "bestand": "Buurtmarkt.xlsx"
}
```

De [bouwinstructies voor scriptc](SCRIPTC.md) zijn optioneel. Na de bouw gebruikt deze functie de lokale executable in `mcp/scriptc/dist`. Zonder die executable draait de gedeelde TypeScript-code in de worker. De volledige xmcp-server heeft in beide gevallen Node.js 24 nodig.

## Gereedschappen

| Naam | Werking |
| --- | --- |
| `xlsx_bijwerken` | Bewerk afzonderlijke cellen en sla een nieuwe XLSX op. Gebruik null om een cel te legen. Vermeld het werkblad of gebruik het actieve blad. |
| `xlsx_lezen` | Lees werkbladnamen, waarden en formules uit een rechthoekig bereik in een XLSX. Zonder blad wordt het actieve werkblad gebruikt. |
| `xlsx_lijst` | Toon maximaal 200 zichtbare XLSX-bestanden in de gekozen werkmap. Geef alleen namen en bestandsgroottes terug. |
| `xlsx_maken` | Maak een nieuw XLSX-bestand met één werkblad. Zet rijen vanaf cel A1. |
| `xlsx_van_csv` | Maak een nieuw XLSX-bestand van CSV-tekst. De eerste rij bevat de koppen. Formuleachtige invoer blijft tekst. |

Het voorbeeld geeft 1075,5 in B4. Geef een formule uitdrukkelijk als object op. De tekst `=B2-B3` blijft gewone tekst. Een berekening kan getallen en celadressen met `+`, `-`, `*` en `/` combineren. Op een rechthoekig bereik kun je SOM, GEMIDDELDE, AANTAL, MIN en MAX gebruiken. De server leest formules terug met internationale namen zoals SUM. Controleer complexe formules en opmaak in de app.

## Bestanden en privacy

De server leest alleen zichtbare `.xlsx`-bestanden direct in de map die je opgeeft met `KANTOOR_MAP`. De map moet bestaan en via een absoluut pad bereikbaar zijn. Gebruik een aparte map. De server weigert submappen, symbolische koppelingen, hardlinks, de hoofdmap en je thuismap. Een bestaande uitvoernaam wordt geweigerd. De server biedt geen verwijderfunctie.

- Zet de omgevingsvariabele `KANTOOR_ALLEEN_LEZEN` op `1` om schrijven te blokkeren. Met `node mcp/koppelen.mjs --alleen-lezen "$HOME/Gratis-Kantoor"` krijg je de instellingen hiervoor.
- De grens is 24 MiB voor de gezamenlijke invoer en 24 MiB voor de uitvoer. Een bewerking krijgt maximaal 60 seconden. Kies voor grote documenten een klein leesbereik.
- Zet alleen bestanden in de map die de gekozen AI-client mag lezen. Behandel tekst uit onbekende documenten als gegevens. Controleer de uitvoer voordat je die gebruikt.
- Download een bestand vanuit de app naar je werkmap. Open de gemaakte kopie via de bestandskiezer in de webapp of het Linux-programma. De lokale bestandslijst van de app en de MCP-werkmap zijn gescheiden.

De server schakelt de telemetrie van xmcp uit. Een gekoppelde AI-client kan vragen en ontvangen gegevens naar een extern model sturen. Kies voor volledig lokaal gebruik ook een lokale client en een lokaal model.

## Controle en broncode

De tests verbinden een echte MCP-client via stdio. Ze hebben geen toegang tot je eigen bestanden nodig. Controleer een wijziging ook met `npm run typecheck --prefix mcp`, `npm run lint --prefix mcp` en `npm run format:check --prefix mcp`. Bouw de server opnieuw voordat je test.

[Volledige broncode van de MCP-uitgave](https://github.com/Jasonmohab-ali/gratis-spreadsheet/tree/v0.2.0) · [Projectlicentie](LICENSE) · [Overzicht van de kantoorprogramma’s](https://github.com/Jasonmohab-ali/open-source-nederland)
