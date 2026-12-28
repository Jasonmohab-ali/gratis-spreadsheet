# Gratis Spreadsheet

De Nederlandstalige editie van 28 december 2026 is een zelfstandige bewerking door Jason Mohab-Ali. Dit project is onafhankelijk van Puter, Vercel, Microsoft en Adobe.

## Herkomst en wijzigingen

- De editor in `editor/` is gebaseerd op [HeyPuter/everything · spreadsheet](https://github.com/HeyPuter/everything/tree/29453aee8ca22aa6128d7eb7a5e91353de000631/src/spreadsheet) van Puter Technologies Inc. en bijdragers. De oorspronkelijke auteursvermeldingen blijven gelden. De licentie voor deze editie is [AGPL-3.0-only](LICENSE).
- De lokale editie past het HTML-startpunt, de laadroutine, opslag, gebruikersinterface, taalbestanden, afhankelijkheden en bouwconfiguratie aan. De programmabestanden van de webapp laden geen Puter-SDK. Een lokale adapter in `editor/src/local.js` implementeert de bestaande bestandsinterface met IndexedDB. De documenten zelf gaan niet door een vertaaldienst.
- De desktopbasis in `src/`, `build.zig`, `build.zig.zon` en `app.zon` komt uit [de Next.js-voorbeeldapp van Vercel Labs Native](https://github.com/vercel-labs/native/tree/4d47c2cfcd256e7835a31342058cb321d5c75217/examples/next) en valt onder [Apache-2.0](LICENSE-NATIVE). De appnaam, de toegestane links, de configuratie en het pakket zijn aangepast. [De aanpassing voor lokale downloads](linux-downloads.patch) geldt voor de Linux-versie van de SDK en wordt op een tijdelijke kopie toegepast.
- De startpagina, de lokale opslaglaag, voorbeelden, installatiebestanden en integratietests zijn toegevoegd door Jason Mohab-Ali. De Nederlandse vertaling is gedeeltelijk voorbereid met het lokale [OPUS-MT-model Engels–Nederlands](https://huggingface.co/Helsinki-NLP/opus-mt-en-nl) via Argos Translate. Jörg Tiedemann en Santhosh Thottingal, *OPUS-MT — Building open translation services for the World*, EAMT 2020. Het oorspronkelijke model valt onder [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) en wordt niet meegeleverd.
- Meegeleverde lettertypen, gegevensbestanden, bibliotheken en afbeeldingen houden hun eigen voorwaarden. Zie de bijbehorende bestanden in [editor/public](editor/public) en de [licentie van de sociale knoppen](docs/images/buttons/LICENSE). De knoppen zijn afkomstig uit [Prestige Player](https://github.com/Jasonmohab-ali/prestige-player).
- De omzetter in [mcp/scriptc](mcp/scriptc) gebruikt [scriptc 0.6.0](https://scriptc.dev/) van Vercel Labs. Het Linux-pakket bevat de native omzetter en de licentieteksten van de runtime onder /usr/share/doc. De webapp gebruikt dezelfde TypeScript-bron.

## Broncode bij de download

De [broncode van versie 0.2.0](https://github.com/Jasonmohab-ali/gratis-spreadsheet/tree/v0.2.0) bevat de wijzigingen, vergrendelde pakketversies, tests en bouwinstructies. Je vindt de actuele code op [gratis-spreadsheet](https://github.com/Jasonmohab-ali/gratis-spreadsheet). Zie de [bouwinstructies](README.md#zelf-bouwen) voor de SDK-versie en het Linux-pakket.
