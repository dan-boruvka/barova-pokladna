# Rozpracované

Co se probírá, co se rozhodlo a co čeká na koho. Každý bod (nadpis `###`) nese štítek: 🔵 v diskusi (na tahu Dan), 🟡 domluveno (staví agent), 🟠 ke kontrole (zkouší Dan), 🟢 hotovo (agent přesune do dokumentace). Bod 🟡 musí mít řádek „Hotovo, když:“.

**Odkud to je:** nápad z předvánoční akce, kde Dan pomáhal za barem. Probráno 21. 12. 2026 (v sezení intranetu GJŠ), převedeno sem z `napady.md` při založení repozitáře. Co je níž označené „rozhodl Dan“, je jeho rozhodnutí; „návrh agenta“ čeká na potvrzení.

**Proč a čí čas šetří:** obsluha nesčítá z hlavy ve frontě a méně se splete při vracení; organizátor má po akci přehled prodeje místo odhadu a ví, kolik čeho nakoupit příště.

## K ověření

- 📍 Zkouška PWA offline na skutečném **iPadu** i tabletu s **Androidem**: instalace na plochu, spuštění bez internetu, data přežijí zavření a restart (bod *Technika*).

---

### 🔵 v diskusi — Průběh akce: od nabídky po export

**Rozhodl Dan:**
1. Dan u projektu rozjede akci a dodá položky s cenami; nabídka se připraví předem.
2. Obsluha si pokladnu otevře v tabletu. Od té chvíle nabídku upravuje sama a má aktuální data.
3. Na konci akce obsluha udělá **export**: tabulka Excel se statistikou, uloží se v zařízení; až je na internetu, pošle ji.
4. **Jedna pokladna = jeden tablet**, víc pokladen naráz zatím ne.

**Otevřené:** jak se nabídka dostane do tabletu. Dan původně uvažoval o staženém HTML souboru; podle bodu *Technika* to bude spíš odkaz na stránku, kterou si tablet nainstaluje, a nabídka v ní (vložená, nebo načtená ze souboru?).

### 🔵 v diskusi — Technika: PWA, offline, iPad i Android

**Rozhodl Dan:** musí fungovat **offline**; běží na **tabletu, iPad i Android**; jde „nainstalovat“ jako **PWA** (celá obrazovka bez lišty prohlížeče, ušetří proužek obrazovky); podporuje **otočení** na výšku i na šířku. Telefon možná později.
*Návrh agenta:*
- Data v prohlížeči (IndexedDB nebo localStorage), do souboru se jen exportuje. Zápis přímo do otevřeného souboru umí jen Chrome a Edge na počítači, na tabletech ne.
- Stažený HTML soubor na iPadu nejspíš nepoběží (aplikace Soubory ho ukáže jen jako náhled a data se neudrží). Proto stránka na webu, jednou otevřená online a nainstalovaná na plochu; pak běží offline.
- Hostování **GitHub Pages**: statická stránka, HTTPS zdarma (PWA ho potřebuje), po každém pushi nová verze hned k vyzkoušení na tabletu.
**Riziko:** iPad smí po delší nečinnosti smazat data webových aplikací, které nejsou nainstalované na ploše. Ověřit při zkoušce (*K ověření* výš); pojistkou je průběžný export.
**Otevřené:** technologie (čisté HTML a JavaScript, nebo framework); rozhodne se až po domluvě podoby.

### 🔵 v diskusi — Nabídka: skupiny, položky, ceny

**Rozhodl Dan:**
- **Editor skupin a položek.** Položka dostane skupinu a cenu. Skupina má barvu, kterou jde vybrat (kvůli barvoslepým). Ikony ne, zabíraly by místo.
- Nabídka jde snadno upravit **i během akce** (přidat, změnit, ubrat).
- Z nabídky jde **vytisknout ceník**.
- **Akční ceny:** těsně před koncem akce se ceny přepnou, aby se doprodalo.
- Nová nabídka vzniká **z loňské** (stejné názvy), aby šly roky porovnat.
**Otevřené:** akční ceny přepnout naráz pro celou nabídku (např. sleva o X), nebo po položkách? Vrátit se po akci na původní ceny?

### 🔵 v diskusi — Obsluha: dlaždice, součet, kolik vrátit

**Rozhodl Dan:** velmi **operativní, názorné a rychlé**. Položky jako barevné dlaždice podle skupiny (jídlo, alko, nealko…), obsluha jen ťuká; položky se načítají a sečtou. Na „klávesnici“ se naťuká, kolik zákazník zaplatil, a ukáže se, kolik vrátit. Zbytek obrazovky (mimo zrcadlový displej) patří obsluze na přehledná, velká a čitelná tlačítka. Tisk účtenky zatím ne.
*Telefon (možná):* na vyžádání přeskupit položky podle četnosti, např. 5 nejčastějších vidět hned, další po rozbalení.
**Otevřené:** jak se opraví špatně ťuknutá položka v rozpracované (ještě nezaplacené) objednávce: ťuknutí na ni v součtu, nebo tlačítko „zpět“?

### 🔵 v diskusi — Had posledních položek: oprava po zaplacení

**Rozhodl Dan:** v řádku dole na obrazovce běží poslední namarkované položky s oddělovačem mezi zákazníky. Ťuknutí na položku nabídne *úprava ceny* nebo *zrušení*; po úpravě položka z hada zmizí. Pokladna ukáže, **kolik zákazníkovi vrátit**. Oprava opraví i evidenci prodeje, ať přehled sedí s kasou.
*Scénář:* obsluha namarkuje 3 svařáky a 1 slivovici, zákazník zaplatí, pak se zjistí, že chtěl jen 2 svařáky. Obsluha ťukne v hadovi na jeden svařák → *zrušení* → pokladna ukáže, kolik vrátit (cena jednoho svařáku), prodej toho svařáku zmizí ze statistiky.
**Otevřené:** kolik položek nebo zákazníků had drží; jde opravit i starší objednávka, která už z hada vypadla?

### 🔵 v diskusi — Zrcadlový displej pro zákazníka

**Rozhodl Dan:** zapíná se volbou, **jen na tabletu**. Malý pruh obrazovky otočený o 180° k zákazníkovi přes pult. Po ťuknutí na položku ukáže její cenu (šedě); po stisku součtu (*Celkem*) celková částka **zezelená**, i pro obsluhu: jasná indikace částky k zaplacení. Podoba se doladí.

### 🔵 v diskusi — Platba: hotovost a QR

**Rozhodl Dan:** platba kartou nebude. **Platba QR kódem** se nabídne ťuknutím na zákaznický displej: ukáže se QR kód s částkou. Zaplacení **potvrdí obsluha** (podívá se na displej zákazníkova telefonu); teprve pak se prodej zapíše jako QR. Hotovost a QR se ve statistice evidují zvlášť.
*Návrh agenta:* česká QR platba (formát SPD: číslo účtu, částka, zpráva) se vygeneruje i bez internetu; číslo účtu se zadá v nastavení akce.
**Otevřené:** co když zákazník QR platbu nedokončí: obsluha přepne na hotovost, nebo objednávku zruší?

### 🔵 v diskusi — Evidence a statistika

**Rozhodl Dan:** evidence **po položkách**, ne po nákupech. **Každý záznam = položka + cena, za kterou se prodala + způsob platby.** Z toho jde spočítat kusy i tržbu, i když se ceny během akce mění (akční ceny, opravy). Statistika po akci **podle skupin i položek**; **export do tabulky Excel**, ať jde porovnat s dalším rokem. Formát srozumitelný člověku i AI (další zpracování, třeba grafy přes AI).
*Návrh agenta:* list *Prodeje* s plochou tabulkou, řádek = jeden prodej (čas, skupina, položka, cena, platba, zrušeno/upraveno), bez sloučených buněk; list *Souhrn* podle skupin a položek (kusy, tržba, z toho hotovost / QR, z toho za akční cenu).
**Otevřené:** jde export udělat i průběžně (pojistka proti ztrátě dat), nebo jen na konci?
