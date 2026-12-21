# Barová pokladna: pokyny pro agenta

## Rozcestník

| Jaký úkol děláš | Co čti | Na co nesahej |
|---|---|---|
| navazuješ na práci („pokračuj“) | [docs/rozpracovano.md](docs/rozpracovano.md) | — |
| diskuse o podobě aplikace | [docs/rozpracovano.md](docs/rozpracovano.md), slovník níž | kód: dokud není podoba domluvená, nic se nestaví |
| stavba bodu 🟡 | bod v [docs/rozpracovano.md](docs/rozpracovano.md) a jeho řádek „Hotovo, když:“ | body bez štítku 🟡 |

## O projektu

- **Co to je:** barová pokladna (název ať se neplete s projektem *pokladní deník*) pro obsluhu u baru na akcích. Jeden tablet = jedna pokladna. Autor a zadavatel je Dan (BB).
- **Kde běží:** statická webová stránka jako PWA (instalace na plochu, celá obrazovka, offline). Hostování nejspíš GitHub Pages (HTTPS, které PWA potřebuje). Tablety iPad i Android, na výšku i na šířku.
- **Kde se vyvíjí:** repozitář na GitHubu; Dan pracuje z počítače (Claude Code ve VS Code) i z tabletu (Claude Code na webu). Push dělá Dan, nebo agent na jeho slovo (v cloudu jinak práce nedojde na GitHub).
- **Stav:** návrh. Technologie (framework, nebo čisté HTML a JavaScript) zatím není rozhodnutá; nic se nescaffolduje, dokud není domluvená podoba.

## Jak se pracuje

1. **Nejdřív zápis, pak stavba.** O čem se začne mluvit, zapíše se do [docs/rozpracovano.md](docs/rozpracovano.md); staví se jen body se štítkem 🟡 domluveno. Štítky: 🔵 v diskusi, 🟡 domluveno, 🟠 ke kontrole, 🟢 hotovo (do 🟢 posouvá jen Dan).
2. **Zapisuje se změna chování, ne vzhledu.** Barva, velikost, pořadí a texty se ladí rovnou na běžící aplikaci.
3. **Před commitem `git status`, nikdy `git add -A` naslepo.** Exporty z akcí (`*.xlsx`, `*.csv`) do repozitáře nepatří.
4. **Commit a push jen na Danovo slovo**, zprávy česky a popisně. Danův styl práce (jazyk, otázky, štítky) má sezení z jeho nastavení v claude.ai; tady je jen to, co v něm není.
5. **Pracuje se ve větvi `main`.** Po větší změně agent nabídne commit; po dokončeném kousku nabídne commit a push. Když se zkoušejí alternativy, nabídne práci ve zvláštní větvi, ať `main` zůstane čistý.

## Slovník

@docs/pojmy.md
