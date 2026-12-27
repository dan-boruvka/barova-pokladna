# Barová pokladna: pokyny pro agenta

## Rozcestník

| Jaký úkol děláš | Co čti | Na co nesahej |
|---|---|---|
| navazuješ na práci („pokračuj“) | [docs/rozpracovano.md](docs/rozpracovano.md) | — |
| diskuse o podobě aplikace | [docs/rozpracovano.md](docs/rozpracovano.md), slovník níž | kód: dokud není podoba domluvená, nic se nestaví |
| stavba bodu 🟡 | bod v [docs/rozpracovano.md](docs/rozpracovano.md) a jeho řádek „Hotovo, když:“, pak `src/stav/pokladna.ts` | body bez štítku 🟡 |
| podržení položky, klávesnice na obrazovce, otáčení tabletu | [docs/chovani.md](docs/chovani.md) (pravidla P a K) | chování iPadu neopravuj odhadem, ověří ho jen skutečný iPad |
| ťukání, had, platba, zamykání PINem, vyprodáno, kasa, konec akce, tlačítka skupin, Mimo ceník | [docs/chovani.md](docs/chovani.md) (pravidla T, H, Q, Z, V, C, N, U, G, M) | ověřená pravidla neměň bez Danova rozhodnutí |
| výpočty, evidence, export, import | `src/logika/` a `testy/` | názvy listů a sloupců exportu: čte je import i loňské soubory |
| vzhled | `src/obrazovky/`, předloha je v [docs/design/](docs/design/README.md), zásady v [docs/prehled/design.md](docs/prehled/design.md) | zamítnuté směry (průsvitné sklo) znovu nenavrhuj |
| provoz bez internetu, aktualizace | `src/stav/offline.ts`, `public/sw.js` | `sw.js` nemá sám nic stahovat ani vyměňovat |

## O projektu

- **Co to je:** barová pokladna (název ať se neplete s projektem *pokladní deník*) pro obsluhu u baru na akcích. Jeden tablet = jedna pokladna. Autor a zadavatel je Dan (BB).
- **Kde běží:** statická webová stránka jako PWA (instalace na plochu, celá obrazovka, offline). Hostování: GitHub Pages (HTTPS, které PWA potřebuje), zveřejní se samo po pushi do `main` (změna jen v dokumentaci nic nezveřejňuje). Tablety iPad i Android, na výšku i na šířku.
- **Kde se vyvíjí:** repozitář na GitHubu; Dan pracuje z počítače (Claude Code ve VS Code) i z tabletu (Claude Code na webu). Push dělá Dan, nebo agent na jeho slovo (v cloudu jinak práce nedojde na GitHub).
- **Repozitář je veřejný** (rozhodl Dan 22. 12. 2026): kód i dokumentace jsou tady pohromadě. Tržby, skutečné PINy, čísla účtů ani exporty z akcí sem nepatří, historie zůstává veřejná i po smazání.
- **Stav:** první verze je postavená (Preact + TypeScript + Vite), body jsou ke kontrole.

## Jak se pracuje

1. **Nejdřív zápis, pak stavba.** O čem se začne mluvit, zapíše se do [docs/rozpracovano.md](docs/rozpracovano.md); staví se jen body se štítkem 🟡 domluveno. Štítky: 🔵 v diskusi, 🟡 domluveno, 🟠 ke kontrole, 🟢 hotovo (do 🟢 posouvá jen Dan).
2. **Zapisuje se změna chování, ne vzhledu.** Barva, velikost, pořadí a texty se ladí rovnou na běžící aplikaci.
3. **Před commitem `git status`, nikdy `git add -A` naslepo.** Exporty z akcí (`*.xlsx`, `*.csv`) do repozitáře nepatří.
4. **Commit a push jen na Danovo slovo** (push kódu do `main` rovnou zveřejní novou verzi), zprávy česky a popisně. Danův styl práce (jazyk, otázky, štítky) má sezení z jeho nastavení v claude.ai; tady je jen to, co v něm není.
5. **Pracuje se ve větvi `main`.** Po větší změně agent nabídne commit; po dokončeném kousku nabídne commit a push. Když se zkoušejí alternativy, nabídne práci ve zvláštní větvi, ať `main` zůstane čistý.

## Orientace v kódu

- `src/logika/`: čisté funkce bez obrazovky. `typy.ts` je datový model, `evidence.ts` prodeje, had a kasa, `akce.ts` životní cyklus akce, `rozlozeni.ts` dlaždice.
- `src/stav/pokladna.ts`: třída `Pokladna`, jediné místo, kde se mění stav. `stav` a `prodeje` se ukládají, `obraz` je jen to, co je zrovna na obrazovce. Trvalá data mění jen metoda `zapis`.
- `src/stav/uloziste.ts`: IndexedDB, stav jako jeden záznam, prodeje po kusech, vše v jedné transakci.
- `src/obrazovky/`: `Kasa.tsx` (pokladna), `Karta.tsx` (nabídky, PIN, číselník), `Administrace.tsx`. Dotyky na pokladně vyhodnocuje `tuknuti.ts` (každý prst zvlášť), ne prohlížeč; oblast, která se posouvá, musí mít `data-posuv`. Připojenou klávesnici obsluhuje `klavesy.ts`. Posun a přiblížení okna, které na iPadu zůstane po klávesnici na obrazovce a po otočení, ruší `posun.ts` (pravidla K v `docs/chovani.md`). Texty nápovědy jsou v `Napoveda.tsx`: změna chování znamená i změnu nápovědy.

## Pravidla kódu

1. **Prodej je otisk.** Název a cena se zapíšou v okamžiku prodeje, změna sortimentu je zpětně nemění.
2. **Loňská akce se bez aktuálního exportu nesmaže** (`smazLonskou`). Blokující kontrola, test se jmenuje BLOKUJÍCÍ. Když padá, opravuje se stavba, ne test.
3. **Export platí, až když obsluha potvrdí, že soubor má**, a jen dokud se evidence nezmění (`zmena` proti `exportZmena`).
4. **Nová verze se nesmí spustit během otevřené akce.** Service worker vydává verzi, kterou stránka označila za aktivní; aktualizuje se jen tlačítkem v administraci.
5. **V prohlížeči bez instalace je jen zkouška** s vlastní databází. Na iPadu má nainstalovaná aplikace jiné úložiště než Safari.
6. Preact 11 nedoplňuje k číslům ve `style` jednotku px, dělá to `src/obrazovky/pixely.ts`.

Příkazy: `npm install`, `npm run dev`, `npm test`, `npm run build` (typy, testy, sestavení).

## Slovník

@docs/pojmy.md
