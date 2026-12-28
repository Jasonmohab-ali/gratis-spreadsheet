# Toegankelijkheid van Gratis Spreadsheet

## Onderzoek op 28 december 2026

Chrome for Testing 161.0.8219.4 op Linux x86-64, Pop!_OS 24.04, met Playwright en axe-core 4.14.1. De geselecteerde regels waren `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` en `wcag22aa`.

De eerste Tab op de startpagina bracht de focus naar de knop voor een nieuw bestand. Op 320, 375, 768 en 1280 CSS-pixels was er op die pagina geen horizontale overloop. De browsertests controleren daarnaast de melding bij een ongeldig bestand, offline bewerken, opslaan, downloaden, terugvinden en verwijderen. Zie [de opdrachten voor de tests](README.md#zelf-bouwen).

De automatische scan van de lege startpagina en de geopende editor met het meegeleverde voorbeeld leverde voor deze regels geen overtredingen op. De editormeting is een momentopname op 1510 × 940 CSS-pixels. De online editor kan omvangrijke werkbalken en een werkvlak met een vaste grootte tonen.

## Bestanden omzetten in versie 0.2.0

De startpagina is ook met beide uitklapbare instructies geopend onderzocht op 320, 375, 768 en 1280 CSS-pixels. Bij die controle vond axe-core geen overtredingen voor de hierboven genoemde regels en paste de pagina binnen de schermbreedte. De browsertest controleert de foutmelding voor ongeldige UTF-8 en een te groot bestand. Een geldig tekstbestand is offline geopend, als nieuw document bewaard en weer gedownload. De inhoud van de download kwam overeen met de uitvoer van de native omzetter.

## Nog handmatig te controleren

Test de volledige bewerking met toetsenbord en schermlezer, ook in de Linux-app. Controleer focus bij dialoogvensters, schermvergroting tot 400%, hoog contrast, verminderde beweging en toetsenbordbediening op een klein scherm. Controleer of celnamen, selecties, waarden en formulefouten zonder zicht te volgen zijn. Verifieer ook de tabelstructuur in een geëxporteerd werkblad.

Er is nog geen gebruikersonderzoek met mensen met een beperking uitgevoerd. De resultaten gelden voor de genoemde schermen en zijn geen verklaring van WCAG-conformiteit. Meld een belemmering via [GitHub Issues](https://github.com/Jasonmohab-ali/gratis-spreadsheet/issues) en laat persoonsgegevens weg.
