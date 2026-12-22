# Rozpracované

Co se probírá, co se rozhodlo a co čeká na koho. Každý bod (nadpis `###`) nese štítek: 🔵 v diskusi (na tahu Dan), 🟡 domluveno (staví agent), 🟠 ke kontrole (zkouší Dan), 🟢 hotovo (agent přesune do dokumentace). Bod 🟡 musí mít řádek „Hotovo, když:“.

**Odkud to je:** nápad z předvánoční akce, kde Dan pomáhal za barem. Probráno 21. 12. 2026 (v sezení intranetu GJŠ), převedeno sem z `napady.md` při založení repozitáře. Co je níž označené „rozhodl Dan“, je jeho rozhodnutí; „návrh agenta“ čeká na potvrzení.

**Přehled pro čtení:** výtah tohoto souboru je v [docs/prehled/funkce.md](prehled/funkce.md) (funkce) a [docs/prehled/design.md](prehled/design.md) (zadání podoby). Při změně bodu tady je potřeba upravit i je.

**Návrh vzhledu:** záloha designového konceptu je v [docs/design/](design/README.md).

**Proč a čí čas šetří:** obsluha nesčítá z hlavy ve frontě a méně se splete při vracení; organizátor má po akci přehled prodeje místo odhadu a ví, kolik čeho nakoupit příště.

## Kde to stojí (22. 12. 2026)

Všechny body jsou 🔵, nic se nestaví. Podoba je rozpracovaná v návrhu a jeho chování odpovídá rozhodnutím níž. Chybí v něm zatím *Import sortimentu*.

| Na co se čeká | Body |
|---|---|
| **jen potvrzení, pak může být 🟡** | Vyprodáno · Položka zdarma · Kdo smí upravit sortiment · Zrcadlový displej · Oblíbené položky · Platba · Pokladní hotovost · Obsluha · Další chování z návrhu |
| **Danovo rozhodnutí** | Import sortimentu · Sortiment (akční ceny) · Had (délka, starší objednávky) · Evidence (průběžný export) · Konec akce (začátek další akce) · Počet prodaných kusů (varianty) |
| **Danův souhlas s návrhem** | Technika (volba technologie, kde poběží) |

## K ověření

- 📍 Zkušební QR kód na 1 Kč naskenovat ve skutečné bankovní aplikaci: sedí účet a příjemce (bod *Platba*)?
- 📍 Zkouška PWA offline na skutečném **iPadu** i tabletu s **Androidem**: instalace na plochu, spuštění bez internetu, data přežijí zavření a restart (bod *Technika*).

---

### 🔵 v diskusi — Průběh akce: od sortimentu po export

**Rozhodl Dan:**
1. Dan u projektu rozjede akci a dodá položky s cenami; sortiment se připraví předem.
2. Obsluha si pokladnu otevře v tabletu. Od té chvíle sortiment upravuje sama a má aktuální data.
3. Na konci akce obsluha udělá **export**: tabulka Excel se statistikou, uloží se v zařízení; až je na internetu, pošle ji.
4. **Jedna pokladna = jeden tablet**, víc pokladen naráz zatím ne.

**Jak se sortiment dostane do tabletu (Dan 22. 12. 2026):** barman ho načte ze souboru, viz bod *Import sortimentu*, nebo ho naťuká v administraci.

### 🔵 v diskusi — Technika: PWA, offline, iPad i Android

**Rozhodl Dan:** musí fungovat **offline**; běží na **tabletu, iPad i Android**; jde „nainstalovat“ jako **PWA** (celá obrazovka bez lišty prohlížeče, ušetří proužek obrazovky); podporuje **otočení** na výšku i na šířku. Telefon možná později.
*Návrh agenta:*
- Data v prohlížeči (IndexedDB nebo localStorage), do souboru se jen exportuje. Zápis přímo do otevřeného souboru umí jen Chrome a Edge na počítači, na tabletech ne.
- Stažený HTML soubor na iPadu nejspíš nepoběží (aplikace Soubory ho ukáže jen jako náhled a data se neudrží). Proto stránka na webu, jednou otevřená online a nainstalovaná na plochu; pak běží offline.
- Hostování **GitHub Pages**: statická stránka, HTTPS zdarma (PWA ho potřebuje), po každém pushi nová verze hned k vyzkoušení na tabletu.
**Riziko:** iPad smí po delší nečinnosti smazat data webových aplikací, které nejsou nainstalované na ploše. Ověřit při zkoušce (*K ověření* výš); pojistkou je průběžný export.
**Cesta do tabletu (Dan 22. 12. 2026):** barman otevře v prohlížeči stránku na GitHub Pages, aplikaci si z ní nainstaluje a od té doby ji má v tabletu a nepotřebuje připojení.
*Úskalí (agent, ověřeno na webu 22. 12. 2026):*
- **Na iPadu má nainstalovaná aplikace jiné úložiště než Safari.** Co se naťuká v prohlížeči před instalací, v aplikaci nebude. → V prohlížeči stránka nabídne jen návod k instalaci, pokladna se spustí až z plochy.
- **Po instalaci ji jednou otevřít ještě s internetem**, ať se stáhne celá. → Aplikace ukáže „Připraveno, funguje bez internetu“.
- **Nová verze nesmí přijít uprostřed akce.** → Aktualizace se nabídne, jen když neběží otevřená akce.
- **Ztracený nebo rozbitý tablet = ztracené prodeje.** Offline tomu zabrání jen průběžný export.
- **GitHub Pages:** repozitář je soukromý; na bezplatném plánu Pages fungují jen z veřejného. Stránka je vždy veřejná. *Návrh:* aplikace v samostatném veřejném repozitáři, dokumentace zůstane v soukromém.
*Návrh technologie (agent):* **Preact + TypeScript, sestavení přes Vite**, data v IndexedDB, Excel čte i píše knihovna přibalená v aplikaci, zveřejnění obstará GitHub Actions po pushi. Výpočty (součty, kasa, vratky, zamykání) odděleně od obrazovek a s automatickými testy.
*Proč ne čisté HTML a JavaScript:* jedna změna se musí projevit na dlaždici, v součtu, v hadovi, na zrcadlovém displeji i v kase; ručně hlídané překreslování je zdroj tichých chyb. *Cena:* mezi kódem a stránkou je krok sestavení navíc.
**Otevřené:** Danův souhlas s technologií a s veřejným repozitářem pro aplikaci.

### 🔵 v diskusi — Sortiment: skupiny, položky, ceny

**Rozhodl Dan:**
- **Editor skupin a položek.** Položka dostane skupinu a cenu. Skupina má barvu, kterou jde vybrat (kvůli barvoslepým). Ikony ne, zabíraly by místo.
- Sortiment jde snadno upravit **i během akce** (přidat, změnit, ubrat).
- Ze sortimentu jde **vytisknout ceník**.
- **Akční ceny:** těsně před koncem akce se ceny přepnou, aby se doprodalo.
- Nový sortiment vzniká **z loňského** (stejné názvy), aby šly roky porovnat.
**Ovládání na dlaždici (rozhodl Dan 21. 12. 2026):** **krátký stisk** dlaždice položku jen namarkuje. **Dlouhý stisk** vyvolá kontextovou nabídku s volbami **Akční cena**, **Zrušit akční cenu**, **Přidat variantu**, **Oblíbená / Zrušit oblíbenou**, **Položka zdarma**, **Vyprodáno / Na skladě**. Akční cena se tedy nastavuje **po položkách**.
**Varianta** *(nový pojem, návrh)*: odrůda položky, např. *Topinka celá / poloviční*.
**Kontextová nabídka a PIN (rozhodl Dan 21. 12. 2026):**
1. **První volba je „Přidat k objednávce“.** Kontextová nabídka má **časovou prodlevu**: když obsluha nic nevybere, položka se po chvíli sama přidá k objednávce. Omylem podržená dlaždice tedy funguje jako obyčejné namarkování.
2. Všechny ostatní volby chtějí PIN. PIN se zadá u první editované položky, **další položky už PIN nechtějí**. **Zamyká až tlačítko Celkem** nebo 10 s nečinnosti (jednotné pravidlo, rozhodl Dan 21. 12. 2026; nahrazuje dřívější „zamkne se prvním namarkováním“). Scénáře viz bod *Položka zdarma*.
3. Kontextová nabídka **pracuje vždy jen s tou jednou položkou**, do celkové konfigurace (administrace) neleze.
*Proč:* obsluha může před koncem akce rychle projít několik položek a dát jim akční cenu bez opakovaného PINu, a pokladna se zamkne s nejbližším Celkem.
**Varianta na dlaždici (rozhodl Dan 21. 12. 2026):** dlaždice s variantami je **dělené tlačítko se šipkou na konci**. Ťuknutí na dlaždici namarkuje **výchozí variantu** (např. celá topinka), ťuknutí na šipku nabídne všechny (celá, poloviční).
*Riziko (agent):* šipka je menší cíl; ve spěchu hrozí ťuknutí vedle a namarkování výchozí varianty místo poloviční. Oprava jde přes hada, velikost šipky ověřit na tabletu.
**Varianta ve statistice (rozhodl Dan):** **zvlášť** (*Topinka celá 40, Topinka ½ 30*). *Návrh agenta:* v listu *Souhrn* k tomu mezisoučet za položku (*Topinka 70*), ať jde odhadnout nákup.
**Otevřené:**
- Délka prodlevy kontextové nabídky (návrh má 5 s, doladí se na tabletu).
- Akční cena a varianty: v návrhu má každá varianta svou cenu, ale akční cena platí jen pro výchozí variantu. Stačí to?
- Hromadné přepnutí všech na akční ceny naráz ještě potřeba je, nebo stačí po položkách?
- Vrátit se po akci na původní ceny?

### 🔵 v diskusi — Import sortimentu

**Rozhodl Dan (22. 12. 2026):** kromě exportu je i **import**. Příští rok si jiný barman na jiném tabletu načte loňský sortiment ze souboru, ať ho nemusí znovu ťukat.
*Návrh agenta:*
- **Jeden soubor pro obojí:** export do Excelu dostane navíc list *Sortiment* (skupiny a barvy, položky, varianty, ceny, oblíbené, pořadí) a import čte jen ten.
- Import je v administraci a **nahradí celý sortiment**; předem ukáže, co se načte. Jde jen před prvním prodejem akce.
- **Nepřenáší se** prodeje, PIN, akční ceny, vyprodáno ani **číslo účtu pro QR**. *Proč účet ne:* se starým nebo podstrčeným souborem by peníze chodily jinam.
- Poškozený soubor pokladna odmítne celý a řekne proč; nenačte půlku.
**Otevřené:** kde se loňský soubor uchová a kdo ho dá novému barmanovi?

### 🔵 v diskusi — Obsluha: dlaždice, součet, kolik vrátit

**Rozhodl Dan:** velmi **operativní, názorné a rychlé**. Položky jako barevné dlaždice podle skupiny (jídlo, alko, nealko…), obsluha jen ťuká; položky se načítají a sečtou. Na „klávesnici“ se naťuká, kolik zákazník zaplatil, a ukáže se, kolik vrátit. Zbytek obrazovky (mimo zrcadlový displej) patří obsluze na přehledná, velká a čitelná tlačítka. Tisk účtenky zatím ne.
*Telefon (možná):* 5 položek vidět hned, další po rozbalení; pořadí viz bod *Oblíbené položky*.
**K potvrzení (z návrhu):** oprava před zaplacením jde oběma cestami: ťuknutí na řádek objednávky ubere 1 kus, *Zpět* ubere naposledy přidaný.

### 🔵 v diskusi — Had posledních položek: oprava po zaplacení

**Rozhodl Dan:** v řádku dole na obrazovce běží poslední namarkované položky s oddělovačem mezi zákazníky. Ťuknutí na položku nabídne *úprava ceny* nebo *zrušení*; po úpravě položka z hada zmizí. Pokladna ukáže, **kolik zákazníkovi vrátit**. Oprava opraví i evidenci prodeje, ať přehled sedí s kasou.
*Scénář:* obsluha namarkuje 3 svařáky a 1 slivovici, zákazník zaplatí, pak se zjistí, že chtěl jen 2 svařáky. Obsluha ťukne v hadovi na jeden svařák → *zrušení* → pokladna ukáže, kolik vrátit (cena jednoho svařáku), prodej toho svařáku zmizí ze statistiky.
**Úprava ceny (rozhodl Dan 22. 12. 2026):** položka zmizí z hada, ale prodej **zůstane v evidenci** s novou cenou (např. 50 → 30 Kč) a příznakem *upraveno*; pokladna ukáže rozdíl. Z evidence odebírá jen *Zrušit položku*.
*Důsledek (agent):* upravenou položku už podruhé opravit nejde, protože v hadovi není.
**Otevřené:** kolik položek nebo zákazníků had drží; jde opravit i starší objednávka, která už z hada vypadla?

### 🔵 v diskusi — Zrcadlový displej pro zákazníka

**Rozhodl Dan:** zapíná se volbou, **jen na tabletu**. Malý pruh obrazovky otočený o 180° k zákazníkovi přes pult. Po ťuknutí na položku ukáže její cenu (šedě); po stisku součtu (*Celkem*) celková částka **zezelená**, i pro obsluhu: jasná indikace částky k zaplacení. Podoba se doladí.

### 🔵 v diskusi — Platba: hotovost a QR

**Rozhodl Dan:** platba kartou nebude. **Platba QR kódem** se nabídne ťuknutím na zákaznický displej: ukáže se QR kód s částkou. Zaplacení **potvrdí obsluha** (podívá se na displej zákazníkova telefonu); teprve pak se prodej zapíše jako QR. Hotovost a QR se ve statistice evidují zvlášť.
*Návrh agenta:* česká QR platba (formát SPD: číslo účtu, částka, zpráva) se vygeneruje i bez internetu.
**K potvrzení (z návrhu):**
- Nedokončená QR platba: tlačítko *Hotovost* vrátí na placení hotově.
- QR jde vyvolat i tlačítkem *Platba QR* na obrazovce placení, nejen přes zrcadlový displej (na telefonu žádný není).
- V administraci (pod PINem) se zadá číslo účtu nebo IBAN, jméno příjemce, variabilní symbol a zpráva. Pokladna zkontroluje číslo účtu a ukáže **zkušební QR kód na 1 Kč** k naskenování. Bez platného účtu QR platba nejde.

### 🔵 v diskusi — Evidence a statistika

**Rozhodl Dan:** evidence **po položkách**, ne po nákupech. **Každý záznam = položka + cena, za kterou se prodala + způsob platby.** Z toho jde spočítat kusy i tržbu, i když se ceny během akce mění (akční ceny, opravy). Statistika po akci **podle skupin i položek**; **export do tabulky Excel**, ať jde porovnat s dalším rokem. Formát srozumitelný člověku i AI (další zpracování, třeba grafy přes AI).
*Návrh agenta:* list *Prodeje* s plochou tabulkou, řádek = jeden prodej (čas, skupina, položka, cena, platba, zrušeno/upraveno), bez sloučených buněk; list *Souhrn* podle skupin a položek (kusy, tržba, z toho hotovost / QR, z toho za akční cenu).
**Otevřené:** jde export udělat i průběžně (pojistka proti ztrátě dat), nebo jen na konci?

### 🔵 v diskusi — Kdo smí upravit sortiment během akce

*Otázka agenta (21. 12. 2026):* ve frontě se dá omylem ťuknout do editoru a změnit cenu nebo smazat položku. Smí sortiment upravit každý, kdo drží tablet, nebo je editor za zámkem (PIN, dlouhé podržení)?
**Rozhodl Dan (21. 12. 2026):** úprava sortimentu je chráněná **PINem**. PIN se nastaví **před prvním záznamem** (prodejem) akce a pak už **nejde změnit až do uzavření akce**; do té doby je v administraci **jen ke čtení** (22. 12. 2026).
*Proč (výklad agenta):* PIN pevný po celou akci = nikdo ho během akce nepřenastaví a nezamkne ostatní.
**Zapomenutý PIN (rozhodl Dan):** nouzová cesta **není**, PIN se musí předat. Při nastavení PINu pokladna obsluhu **upozorní, ať ho sdělí někomu, kdo zůstane do konce akce** (většinou někdo z další obsluhy).
**Co PIN zamyká (rozhodl Dan):** administraci, volby kontextové nabídky (kromě *Přidat k objednávce*), výběr / vklad do kasy a *Připsat k uzavřené akci*. **Bez PINu** (pro každého) zůstává oprava chybného markování v hadovi.
**Export (rozhodl Dan 22. 12. 2026):** jen v administraci, tedy **pod PINem**. Nahrazuje dřívější „export bez PINu“.

### 🔵 v diskusi — Konec akce: co s daty po exportu

*Otázka agenta:* po exportu data zůstanou, smažou se, nebo se akce archivuje? Kdy a jak se na stejném tabletu začne další akce?
**Rozhodl Dan (21. 12. 2026):** **uzavření akce** je samostatný krok (export ho sám neprovede). Dělá se z **administrace** (tam, kde se přidávají položky), chráněného PINem.
**Data po uzavření (rozhodl Dan 21. 12. 2026):** data uzavřené akce v tabletu **zůstanou**. V administraci je volba **„Smazat loňská data“**:
1. Po potvrzení se smažou **jen objednávky a statistiky** (prodeje).
2. Následuje dotaz **„Smazat i sortiment?“** Ano → vyčistí se i položky a **zůstanou jen skupiny** (Dan řekl „oddíly“, platí *skupina*), do kterých jde přidávat položky. Ne → sortiment zůstane pro další akci (navazuje na „nový sortiment vzniká z loňské“).
3. Každá položka má v možnostech i **přidat varianty** (panák velký / malý, topinka celá / poloviční).
**Po uzavření akce (rozhodl Dan 22. 12. 2026):** pokladna zůstane **plně funkční**, ale prodeje **se do akce už nepočítají**; je to jen „chytrá kalkulačka“ (sčítá a ukáže, kolik vrátit).
*Důsledky (agent):* peníze z prodeje po uzavření jsou v kase, ale ne v *V kase má být*, takže kasa „přebývá“. Na obrazovce musí být vidět, že akce je uzavřená a nic se nezapisuje (vzhled doladit).
**Návrat k akci (rozhodl Dan):** na obrazovce je **vidět, že je akce uzavřená** (indikátor). Ťuknutí na indikátor → PIN → volba **„Připsat k uzavřené akci“**. Nahrazuje *Znovu otevřít akci* z návrhu.
**Připsání = znovuotevření (rozhodl Dan):** *Připsat k uzavřené akci* akci **znovu otevře**; po prvním připsání pokladna ohlásí, že **akce je znovu otevřená**, a další prodeje se zapisují, dokud ji někdo znovu neuzavře.
*Návrh agenta:* dřívější export se tím označí jako **zastaralý**; pojistka u *Smazat loňská data* hlídá export pořízený **po posledním prodeji**, ne jakýkoli.
**Pojistka proti ztrátě (rozhodl Dan):** před mazáním pokladna **vždy nabídne export loňských dat; bez exportu smazat nepůjde.** *(Kandidát na blokující kontrolu: ztráta prodejů.)*
**Pojmy (rozhodl Dan 21. 12. 2026):** platí **administrace** (dříve *Editace akce*), **sortiment** (dříve *nabídka*), **skupina** (ne *oddíl*). Slovo *nabídka* zůstává jen pro kontextovou nabídku na dlaždici.
**Otevřené:**
- Jde uzavřenou akci ještě znovu exportovat? (Výklad agenta: ano, data zůstávají.)
- Jdou po uzavření ještě opravovat starší prodeje v hadovi? (V návrhu ano a mění to evidenci uzavřené akce.)
- Jak se začne další akce (nový PIN, název, datum)?

### 🔵 v diskusi — Pokladní hotovost: počáteční stav kasy

*Otázka agenta:* zadává se na začátku, kolik je v kase drobných, aby šlo na konci porovnat hotovostní tržbu se skutečným obsahem kasy?
**Rozhodl Dan (21. 12. 2026):** ano, pokladna zná **počáteční stav kasy**. *(Výklad agenta, k potvrzení: na konci ukáže, kolik má v kase být = počáteční stav + tržba v hotovosti, a obojí jde do exportu.)*
**Výběr a vklad během akce (rozhodl Dan 21. 12. 2026):** **dlouhý stisk tlačítka, kterým se jde do administrace**, nabídne **Beru z kasy** / **Přidávám do kasy** (zadá se částka). Očekávaný stav kasy na konci s nimi počítá.
Výběr i vklad **chtějí PIN** (rozhodl Dan).
**K potvrzení (z návrhu):** počáteční stav se zadává v administraci a jde kdykoli přepsat. Výběr a vklad jdou zapsat i přímo v administraci.

### 🔵 v diskusi — Položka zdarma

*Otázka agenta:* jak zapsat svařák pro pomocníka nebo ochutnávku: položka za 0 Kč (počítá se do kusů), nebo se neeviduje vůbec?
**Rozhodl Dan (21. 12. 2026):** v kontextové nabídce (dlouhý stisk dlaždice) je volba **Položka zdarma**, chce **PIN**. Odemčení platí pro rozpracovanou objednávku; **po stisku Součet (*Celkem*) se znovu zamkne**.
*Návrh agenta:* zdarma vydaný kus se eviduje jako prodej za 0 Kč s příznakem *zdarma*; ve statistice se počítá do kusů (kvůli nákupu), v souhrnu zvlášť sloupec *z toho zdarma*.
**Zamykání PINem (rozhodl Dan 21. 12. 2026), scénáře:**
1. Svařák → dlouhý stisk → *Položka zdarma* → PIN. K tomu topinka → *Položka zdarma* → **PIN už nechce** (odemčeno).
2. Objednávka jen ze zdarma položek (0 Kč) → **Celkem** → výdej se rovnou zapíše **bez obrazovky placení** a **blikne „Zamknuto“** (potvrzeno 22. 12. 2026).
3. Nic nenamarkováno → **Celkem** → **blikne „Zamknuto“** (ruční zamknutí, jediná cesta; zvláštní tlačítko *Zamknout* nebude, 22. 12. 2026).
4. Namarkováno cokoli za peníze → **Celkem** ukončuje objednávku jako obvykle (a zamyká).
Tlačítko se jmenuje **Celkem**.
Pravidlo *Celkem zamyká* platí stejně pro akční ceny i varianty (rozhodl Dan).
**Malý administrační režim (rozhodl Dan 21. 12. 2026):** stav po odemčení PINem pro volby kontextové nabídky (zdarma, akční cena, varianta). Kromě *Celkem* se ukončí i **po 10 s nečinnosti** (číslo orientační, doladí se na tabletu): na displeji blikne „Zamknuto“. Co už bylo změněné, zůstává; nic se nevrací.
*Scénář:* změním akční cenu, 10 s nic nedělám → blikne „Zamknuto“, akční cena platí.
*Důsledek (agent):* kdo dá svařák zdarma a pak 10 s hledá topinku, zadá PIN znovu.
**Administrace a zamykání (rozhodl Dan):** v (velké) administraci se nad věcmi přemýšlí, proto **žádný časový limit**; zamkne se až potvrzením **Uložit**.

### 🔵 v diskusi — Vyprodáno

*Otázka agenta:* když dojde zboží, jde dlaždici dočasně zašednout nebo skrýt, aby se omylem neprodávala?
**Rozhodl Dan (21. 12. 2026):** volba **Vyprodáno** v kontextové nabídce (tedy pod PINem). *Návrh agenta:* dlaždice zašedne a ťuknutí na ni nic nenamarkuje.
**Zrušení a export (rozhodl Dan):** volba je **přepínač Vyprodáno / Na skladě** v kontextové nabídce. **Do exportu se vyprodání nezapisuje.**

### 🔵 v diskusi — Oblíbené položky (hvězdička)

*Přišlo z návrhu vzhledu (22. 12. 2026), Dan chce zapsat.* Položka může být **oblíbená**: označí se hvězdičkou v administraci nebo volbou *Oblíbená / Zrušit oblíbenou* v kontextové nabídce (pod PINem).
- Oblíbené stojí **na začátku své skupiny** a nikdy se neschovají pod šipku, když se dlaždice nevejdou.
- Když se oblíbenost změní během rozpracované objednávky, dlaždice se **přeskládají až po zaplacení** (blikne „Přeskládá se po zaplacení“), ať obsluze neuskočí pod prstem.
- Administrace ukazuje, kolik oblíbených se na displej vejde; při přebytku varuje.
**Telefon (rozhodl Dan 22. 12. 2026):** pět míst dostanou **napřed oblíbené**, zbylá se doplní **podle četnosti** prodeje; pak dlaždice *Další položky*. *Návrh agenta:* pořadí se přepočítá jen po zaplacení; při víc než pěti oblíbených rozhoduje pořadí v administraci.

### 🔵 v diskusi — Počet prodaných kusů v administraci

*Přišlo z návrhu vzhledu (22. 12. 2026), Dan chce zapsat.* U každé položky v administraci je **„Prodáno N×“** (z prodejů aktuální akce). Souhrn v administraci ukazuje i tržbu celkem, z toho hotově / QR, vydáno zdarma (ks), výběry a vklady, **V kase má být** a tři nejprodávanější.
**Otevřené:** počítají se varianty u položky dohromady, nebo zvlášť (ve statistice jsou zvlášť)? Odečtou se zrušené kusy z hada (návrh je odečítá)?

### 🔵 v diskusi — Další chování, které přinesl návrh vzhledu

*Agent vytáhl z návrhu ([docs/design/](design/README.md)) 22. 12. 2026. Nic z toho není rozhodnuté; Dan potvrdí, nebo škrtne. Co patří k jinému bodu, je zapsané tam jako „K potvrzení (z návrhu)“.*
1. **Přetékání dlaždic:** co se nevejde, schová se na konec skupiny pod úzkou dlaždici se šipkou *+N*; rozvinutá skupina zůstane otevřená do zaplacení.
2. **Počet kusů na dlaždici:** dlaždice ukazuje, kolikrát je v rozpracované objednávce (*2×*).
3. **Placení hotově:** rychlá tlačítka 100 / 200 / 500 / 1000 / 2000 a *Přesně*; když zákazník dal méně, ukáže se *Chybí* a *Zaplaceno* nejde. Po zaplacení zůstane *Poslední zákazník: vrátit X Kč*.
4. **Oprava v hadovi:** po zvýšení ceny ukáže *Doplatit*. Vratka u QR objednávky se bere **z kasy** (zapíše se jako výběr).
5. **Odemčeno:** nad dlaždicemi je lišta *Odemčeno, zamkne se za X s*. Odpočet se obnoví po každé akci (i po namarkování), během otevřené karty stojí.
6. **Administrace jde otevřít jen při prázdné objednávce** (tlačítko je jinak skryté); totéž platí pro *Beru z kasy / Přidávám do kasy*.
7. **V administraci:** název akce, zapnutí zrcadlového displeje, pořadí položek šipkami, mazání položky s *Vrátit zpět*, *Vyprodáno / Na skladě* i tady.
8. **Telefon, *Další položky*:** celý sortiment jako posuvný seznam přes většinu obrazovky; zpět tlačítkem *Jen nejčastější*.
