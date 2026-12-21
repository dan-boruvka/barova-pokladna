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
- **Kde se vyvíjí:** repozitář na GitHubu; Dan pracuje z počítače (Claude Code ve VS Code) i z tabletu (Claude Code na webu). Vytvoření vzdáleného repozitáře a push dělá Dan.
- **Stav:** návrh. Technologie (framework, nebo čisté HTML a JavaScript) zatím není rozhodnutá; nic se nescaffolduje, dokud není domluvená podoba.

## Jak se pracuje

1. **Nejdřív zápis, pak stavba.** O čem se začne mluvit, zapíše se do [docs/rozpracovano.md](docs/rozpracovano.md); staví se jen body se štítkem 🟡 domluveno. Štítky: 🔵 v diskusi, 🟡 domluveno, 🟠 ke kontrole, 🟢 hotovo (do 🟢 posouvá jen Dan).
2. **Zapisuje se změna chování, ne vzhledu.** Barva, velikost, pořadí a texty se ladí rovnou na běžící aplikaci.
3. **Před commitem `git status`, nikdy `git add -A` naslepo.** Exporty z akcí (`*.xlsx`, `*.csv`) do repozitáře nepatří.

## Jak pracovat s Danem

*(Výtah z Danových osobních pravidel, aby je znalo i sezení v cloudu, které jeho počítač nevidí.)*

- **Česky, tykáme si.** Dan je v projektu vedoucí, ne programátor: vysvětluj principy a důsledky pro obsluhu a pro akci, ne syntaxi.
- **Jedna konkrétní otázka najednou**, ne pět na konci zprávy. Když odpoví jen na část, zeptej se znovu; mlčení není souhlas.
- **Napřed problém, potom řešení**, konkrétním scénářem („Obsluha ťukne… a stane se…“). Co jde navrhnout samo (stavy, datový model), navrhni a dej k opravě; jak to chodí na akci, se zeptej.
- **U každého údaje se ptej na jeho život:** kdo ho nastavuje, kdy se mění a co se stane s tím, co na něm závisí (cena se změní během akce → co s prodeji).
- **Dva režimy:** „diktuju myšlenky“ = jen krátce potvrď a zapiš, bez návrhů; „pojďme diskutovat“ = kritický názor, slabá místa a alternativy.
- **„Nápad:“ na začátku zprávy** = zapsat. K projektu do `docs/rozpracovano.md` jako 🔵; co sem nepatří, napiš Danovi jako text, ať si ho přenese do svých nápadů.
- **Rozhraní po malých krocích:** jedna změna, ukázat, pokračovat. Texty v rozhraní krátké, tlačítko je sloveso. Připomínky ke vzhledu zapracuj rovnou.
- **Hotové znamená ověřené**, ne napsané. Do 🟢 posouvá jen Dan. Bod 🟡 má řádek „Hotovo, když:“.
- **Když něco potřebuješ od Dana udělat**, dej na konec odpovědi číslovaný seznam kroků.
- **Commit a push jen na Danovo slovo.** Zprávy commitů česky a popisně. Nabídni commit, když se nasbírá víc změn.
- **Když se oprava potřetí nepovede**, nezkoušej počtvrté: zapiš do `docs/rozpracovano.md`, co nefungovalo, a navrhni nové sezení.

## Slovník

@docs/pojmy.md
