# Designový koncept: záloha návrhu

Kopie návrhu [Barová pokladna – designový koncept](https://claude.ai/artifact/N12yuRoK4h64jaRRagxx5f), stažená 22. 12. 2026 (verze `1797952897-fe03`). Zadání, podle kterého vznikl, je v [docs/prehled/design.md](../prehled/design.md).

- **Zdrojem je návrh na claude.ai, ne tahle složka.** Pozdější úpravy se sem samy nepropíšou; ukládají se znovu na Danovo slovo. Soubory tady ručně neupravovat.
- **Je to návrh vzhledu, ne kód aplikace.** Co je v něm nakreslené, tím není domluvené: rozhodnutí jsou v [docs/rozpracovano.md](../rozpracovano.md).
- **Soubory samy v prohlížeči nefungují.** Odkazují na `support.js`, běhový soubor nástroje pro návrhy, který v návrhu uložený není. Prohlížet návrh jde přes odkaz výš.

| Soubor | Co v něm je |
|---|---|
| `Main.dc.html` | celý návrh: pokladna i administrace, vzhled a chování |
| ostatní `*.dc.html` | jednotlivé obrazovky a stavy; jen vkládají `Main` s jiným nastavením |
| `canvas.json` | rozmístění obrazovek na plátně, jejich názvy a poznámky |
