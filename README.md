# Barová pokladna

Jednoduchá pokladna pro obsluhu za barem na školních a podobných akcích. Běží v tabletu (iPad i Android) jako webová aplikace, kterou jde nainstalovat na plochu (PWA). Funguje bez internetu. Obsluha ťuká na barevné dlaždice položek a pokladna sečte objednávku a ukáže, kolik vrátit. Na konci akce vyexportuje statistiku prodeje do tabulky, ať jde porovnat s dalším rokem.

**Stav:** první verze, zčásti ověřená. Co se probírá a zkouší, je v [docs/rozpracovano.md](docs/rozpracovano.md), ověřená pravidla v [docs/chovani.md](docs/chovani.md).

## Vývoj

```
npm install
npm run dev      # běžící aplikace
npm test         # testy výpočtů a souborů
npm run build    # typy, testy a sestavení do dist/
```

Po pushi do `main` se stránka sama sestaví a zveřejní na GitHub Pages. Data z prodeje zůstávají jen v tabletu, žádný server není.

Název „Barová pokladna“ (Dan 21. 12. 2026), ať se neplete s projektem *pokladní deník*.

Autor: Dan Borůvka.
