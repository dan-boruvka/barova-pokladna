# Rozpracované

Co se probírá, co se rozhodlo a co čeká na koho. Každý bod (nadpis `###`) nese štítek: 🔵 v diskusi (na tahu Dan), 🟡 domluveno (staví agent), 🟠 ke kontrole (zkouší Dan), 🟢 hotovo (agent přesune do dokumentace). Bod 🟡 musí mít řádek „Hotovo, když:“.

**Odkud to je:** nápad z předvánoční akce, kde Dan pomáhal za barem. Probráno 21. 12. 2026 (v sezení intranetu GJŠ), převedeno sem z `napady.md` při založení repozitáře. Co je níž označené „rozhodl Dan“, je jeho rozhodnutí; „návrh agenta“ čeká na potvrzení.

**Přehled pro čtení:** výtah tohoto souboru je v [docs/prehled/funkce.md](prehled/funkce.md) (funkce) a [docs/prehled/design.md](prehled/design.md) (zadání podoby). Při změně bodu tady je potřeba upravit i je.

**Návrh vzhledu:** záloha designového konceptu je v [docs/design/](design/README.md).

**Proč a čí čas šetří:** obsluha nesčítá z hlavy ve frontě a méně se splete při vracení; organizátor má po akci přehled prodeje místo odhadu a ví, kolik čeho nakoupit příště.

## Kde to stojí (22. 12. 2026)

**Dan dal pokyn stavět** („může být veřejný, commit, push a můžeš začít stavět“), první verze je postavená a všechny body jsou 🟠 ke kontrole. Co bylo v bodech ještě *Otevřené*, má na začátku bodu řádek *Zvolil agent*; otázky zůstaly níž v bodě, ať je vidět, z čeho se vybíralo.

Aplikace je **v tomhle repozitáři vedle dokumentace** a repozitář je veřejný (rozhodl Dan 22. 12. 2026). Běží na https://dan-boruvka.github.io/barova-pokladna/, zveřejněno 22. 12. 2026. *Proč ne dva:* dokumentace se nerozejde s kódem a Dan se stará o jednu věc. *Cena:* zápisy z diskuzí i historie změn jsou veřejné.

**Ověřeno (agent):** 33 testů výpočtů a souborů; v prohlížeči průchod od prázdného tabletu po smazání loňských dat, prodej bez internetu, aktualizace až po uzavření akce, import na druhém zařízení. **Na tabletu:** instalace a provoz bez internetu prošly (*K ověření* níž), ostatní body zkouší Dan postupně.

## K ověření

- ✅ **Prošlo 22. 12. 2026:** platba QR se skutečnou bankovní aplikací (bod *Platba*).
- 📍 Zkouška PWA offline na skutečném **iPadu** i tabletu s **Androidem**: instalace na plochu, spuštění bez internetu, data přežijí zavření a restart (bod *Technika*).
  - **Prošlo 22. 12. 2026** na Danově tabletu s **Androidem**: instalace, spuštění bez internetu, prodej zůstal v hadovi. **Zbývá iPad**, Dan ho bude mít nejspíš 25. 12. 2026.

- 📍 **iPad a Android:** po psaní v administraci nezůstane stránka posunutá (pět scénářů v bodu *Technika*, *Oprava: posunutá administrace na iPadu*).

---

### 🟠 ke kontrole — Průběh akce: od sortimentu po export

**Hotovo, když:** Barman na prázdném tabletu načte sortiment, nastaví PIN, prodá svařák a v administraci udělá export; soubor má v tabletu.

**Rozhodl Dan:**
1. Dan u projektu rozjede akci a dodá položky s cenami; sortiment se připraví předem.
2. Obsluha si pokladnu otevře v tabletu. Od té chvíle sortiment upravuje sama a má aktuální data.
3. Na konci akce obsluha udělá **export**: tabulka Excel se statistikou, uloží se v zařízení; až je na internetu, pošle ji.
4. **Jedna pokladna = jeden tablet**, víc pokladen naráz zatím ne.

**Jak se sortiment dostane do tabletu (Dan 22. 12. 2026):** barman ho načte ze souboru, viz bod *Import sortimentu*, nebo ho naťuká v administraci.

### 🟠 ke kontrole — Technika: PWA, offline, iPad i Android

**Hotovo, když:** Barman otevře adresu na iPadu v Safari → vidí jen návod k instalaci. Spustí pokladnu z plochy, uvidí „Připraveno, funguje bez internetu“, vypne wifi, zavře ji a znovu otevře → běží a prodeje v ní jsou. Během otevřené akce se nová verze nespustí, ani když se pokladna zavře a znovu otevře.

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
- **GitHub Pages:** repozitář je soukromý; na bezplatném plánu Pages fungují jen z veřejného. Stránka je vždy veřejná. *Rozhodl Dan (22. 12. 2026):* jeden veřejný repozitář pro kód i dokumentaci.
*Návrh technologie (agent):* **Preact + TypeScript, sestavení přes Vite**, data v IndexedDB, Excel čte i píše knihovna přibalená v aplikaci, zveřejnění obstará GitHub Actions po pushi. Výpočty (součty, kasa, vratky, zamykání) odděleně od obrazovek a s automatickými testy.
*Proč ne čisté HTML a JavaScript:* jedna změna se musí projevit na dlaždici, v součtu, v hadovi, na zrcadlovém displeji i v kase; ručně hlídané překreslování je zdroj tichých chyb. *Cena:* mezi kódem a stránkou je krok sestavení navíc.
**Rozhodl Dan (22. 12. 2026):** technologie podle návrhu, repozitář veřejný.
**Aktualizace (agent):** prohlížeč by novou verzi sám spustil při dalším otevření, tedy i uprostřed akce. Pokladna si proto drží staženou verzi sama a novou stáhne až na ťuknutí v administraci.

**Oprava: posunutá administrace na iPadu** (Dan chybu zopakoval 25. 12. 2026, nainstalovaná PWA na šířku, verze fbdd0f5)
- **Postup:** administrace → ťuknout do pole *Zpráva pro příjemce* → něco napsat → schovat klávesnici. **Má se stát:** administrace vypadá stejně jako před psaním. **Stane se:** celá stránka zůstane posunutá nahoru, chybí lišta s *Nápovědou* a *Uložit*, dole je tmavý pruh. Jedno až dvě dvojitá ťuknutí ji vrátí.
- **Příčina (hypotéza, na iPadu neověřená):** iPad při psaní posune celé okno, aby pole bylo nad klávesnicí, a po jejím schování ho nevrátí. Rozložení je v pořádku, visí jen posun.
- **Řešení:** `src/obrazovky/posun.ts` po schování klávesnice vrátí okno na začátek. Nevrací ho, dokud se píše (tedy ani při přechodu z pole do pole), a když je stránka zvětšená prsty. Kde posun nezůstal (Android), neudělá nic.
- **`#app` se přes `position: fixed` neukotvuje** (zvolil agent, Dan opraví): iPadOS 26 má hlášené chyby, kdy se po schování klávesnice posunou právě ukotvené prvky, a ukotvení by zasáhlo i Android a tisk ceníku. Zůstává jako další krok, kdyby vrácení okna nestačilo.
- **Hotovo, když:**
  1. Po stejném postupu je lišta vidět a tmavý pruh není.
  2. Totéž platí na výšku a u pole *Částka* v horní části administrace.
  3. Při přechodu z pole do pole zůstane pole, do kterého se píše, vidět nad klávesnicí.
  4. Na Androidu se psaní v administraci chová jako dosud.
- Emulace v počítači klávesnici iPadu neukáže, ověří to Dan na iPadu.
- **Zkouška 25. 12. 2026 (Dan):** po opravě 836a600 pruh na šířku trvá. Navíc se **po otočení displeje rozložení nepřeskládá**. Dan navrhl stránku překreslit podle orientace, i po skrytí klávesnice.
- **Nepřeskládané rozložení, zopakováno na počítači:** psát v administraci → otočit tablet s otevřenou klávesnicí → schovat ji tak, že pole zůstane vybrané → *Uložit*. Pokladna na výšku zůstala rozložená pro nízkou obrazovku. *Příčina:* aplikace při psaní změnu výšky schválně ignoruje a po psaní ji nedohnala. *Oprava:* `App.tsx` plochu přeměří po opuštění pole a při přechodu na jinou obrazovku. Jestli Dan na iPadu narazil právě na tohle, ověřené není.
- **Pruh, druhý pokus (na počítači zopakovat nejde):** WebKit má pro instalované aplikace na iPadu otevřenou chybu [254861](https://bugs.webkit.org/show_bug.cgi?id=254861): nové rozměry po schování klávesnice hlásí se zpožděním. `posun.ts` proto kontroluje okno třikrát během první sekundy a po psaní i po otočení stránku na iPadu překreslí (Danův návrh). Dokud je vybrané pole, nepřekresluje, zmizel by kurzor. Android nepřekresluje.
- **Dočasný výpis pro iPad** (měření okna pod *Verze pokladny*) je po zkouškách smazaný. Kdyby byl znovu potřeba, je v commitu 7ca2b62: `mereni` v `posun.ts` a `MereniOkna` v `Administrace.tsx`.
- **Zkouška 25. 12. 2026 (Dan, verze 291a417):** **pruh se na iPadu už neobjevuje.** Po otočení se ale administrace nevejde na obrazovku, vpravo je uříznutá, na výšku i na šířku.
- **Přiblížení po otočení (změřeno na iPadu):** po otočení na šířku má stránka i pokladna správných 1112×814, ale zvětšení je 1,34 a vidět je jen 829×607. Rozložení je tedy v pořádku, iPad jen nechal stránku přiblíženou. Při měření bylo vybrané pole. *Oprava:* `posun.ts` na iPadu nastaví stránce nejvyšší zvětšení 1 a po otočení zbylé přiblížení zruší. *Důsledek:* v pokladně na iPadu nejspíš nepůjde stránku zvětšit prsty (zvolil agent, Dan opraví). Android se nemění.
- **Zkouška 25. 12. 2026 (Dan, verze 7b9db25):** **otáčení je bez problémů** (scénář 5 prošel). Po schování klávesnice se **občas objeví kousek pruhu**, otočení ho opraví. Android po těchto opravách Dan zatím nepotvrdil.
- **Zbytek pruhu, co se zatím ví a co nefungovalo** (třetí oprava téže věci; Dan 25. 12. 2026 rozhodl opravit ji ve stejném sezení):
  - *Změřeno na iPadu:* s klávesnicí je okno posunuté o 177 a výřez vysoký 406 z 814. Po schování klávesnice jsou všechna čísla v pořádku (posun 0, 1112×814) už při první kontrole po 100 ms, tedy bez zásahu `posun.ts`. Byl-li pruh vidět právě tehdy (Dan to nenapsal), čísla ho neprozradí a jde nejspíš o nepřekreslenou plochu.
  - *Díra v opravě 291a417:* **iPad po schování klávesnice nechá pole vybrané** (ve výpisu všude „v poli“). `vrat()` ale s vybraným polem nepřekresluje, takže se stránka po klávesnici nepřekreslila nikdy, překreslení proběhne až po ťuknutí jinam. Ani po otočení s vybraným polem se `prekresliStranku()` nevolá; tam pruh opraví otočení samo.
  - *Nefungovalo nebo nestačilo:* samotné vrácení okna na začátek (836a600); překreslení až po opuštění pole (291a417).
  - *Postaveno, ke kontrole na iPadu:* když na iPadu klávesnice byla vidět a zmizela, `posun.ts` zruší výběr pole (`blur`) a tím spustí překreslení. Při přechodu z pole do pole klávesnice zůstává, toho se to nedotkne. *Cena:* s připojenou klávesnicí může být po jejím připojení uprostřed psaní potřeba ťuknout do pole znovu.
  - *Hotovo, když:* na šířku i na výšku desetkrát po sobě psát do *Zpráva pro příjemce* a schovat klávesnici → pruh se neobjeví ani jednou.
- **Zkouška 25. 12. 2026 (Dan, verze 7ca2b62):** na šířku se pruh ukázal jen při prvním schování klávesnice, pak už ne. Čím se první pokus liší, z kódu neplyne a ve výpisu už nebyl (držel jen posledních 24 řádků). Na výšku a na Androidu Dan zatím nepotvrdil. **Rozhodl Dan (25. 12. 2026):** zbytek nechat být. *Proč:* hrozí jen po psaní v administraci, u pultu nevadí a otočení ho opraví.
- **Hotovo, když, navíc:**
  5. Po otočení tabletu, i během psaní a těsně po něm, se administrace i pokladna přeskládají podle nové orientace a vejdou se celé na obrazovku.

### 🟠 ke kontrole — Sortiment: skupiny, položky, ceny

*Dan ověřil 23. 12. 2026 na Androidu: akční cena, varianta přes podržení, vyprodáno.*

**Hotovo, když:** Obsluha podrží topinku, dá *Akční cena*, PIN, 25 → další topinka stojí 25 Kč a v exportu je označená jako akční. Ťuknutí na šipku u topinky nabídne celou a poloviční.
**Zvolil agent, ať se dá stavět (Dan opraví):** Akční cena platí u položky s variantami jen pro výchozí variantu. Hromadné přepnutí na akční ceny se nestaví. Akční ceny a vyprodáno se samy zruší při začátku další akce.

**Rozhodl Dan:**
- **Editor skupin a položek.** Položka dostane skupinu a cenu. Skupina má barvu, kterou jde vybrat (kvůli barvoslepým). Ikony ne, zabíraly by místo.
- Sortiment jde snadno upravit **i během akce** (přidat, změnit, ubrat).
- Ze sortimentu jde **vytisknout ceník**.
- **Akční ceny:** těsně před koncem akce se ceny přepnou, aby se doprodalo.
- Nový sortiment vzniká **z loňského** (stejné názvy), aby šly roky porovnat.
**Ovládání na dlaždici (rozhodl Dan 21. 12. 2026):** **krátký stisk** dlaždice položku jen namarkuje. **Dlouhý stisk** vyvolá kontextovou nabídku s volbami **Akční cena**, **Zrušit akční cenu**, **Přidat variantu**, **Oblíbená / Zrušit oblíbenou**, **Položka zdarma**, **Vyprodáno / Na skladě**. Akční cena se tedy nastavuje **po položkách**.
**Varianta** *(nový pojem, návrh)*: odrůda položky, např. *Topinka celá / poloviční*.
**Kontextová nabídka a PIN (rozhodl Dan 21. 12. 2026):**
1. **První volba je „Přidat k objednávce“.** Nabídka **nemá časovač**: zůstane otevřená, dokud obsluha nevybere volbu nebo ji nezavře křížkem (rozhodl Dan 25. 12. 2026 po konzultaci s číšníkem; ruší dřívější přidání samo po 5 s). Viz bod *Podržení položky bez časovače*.
2. Všechny ostatní volby chtějí PIN. PIN se zadá u první editované položky, **další položky už PIN nechtějí**. **Zamyká až tlačítko Celkem** nebo 15 s nečinnosti (jednotné pravidlo, rozhodl Dan 21. 12. 2026; nahrazuje dřívější „zamkne se prvním namarkováním“). Scénáře viz bod *Položka zdarma*.
3. Kontextová nabídka **pracuje vždy jen s tou jednou položkou**, do celkové konfigurace (administrace) neleze.
*Proč:* obsluha může před koncem akce rychle projít několik položek a dát jim akční cenu bez opakovaného PINu, a pokladna se zamkne s nejbližším Celkem.
**Varianta na dlaždici (rozhodl Dan 21. 12. 2026):** dlaždice s variantami je **dělené tlačítko se šipkou na konci**. Ťuknutí na dlaždici namarkuje **výchozí variantu** (např. celá topinka), ťuknutí na šipku nabídne všechny (celá, poloviční).
*Riziko (agent):* šipka je menší cíl; ve spěchu hrozí ťuknutí vedle a namarkování výchozí varianty místo poloviční. Oprava jde přes hada, velikost šipky ověřit na tabletu.
**Varianta ve statistice (rozhodl Dan):** **zvlášť** (*Topinka celá 40, Topinka ½ 30*). *Návrh agenta:* v listu *Souhrn* k tomu mezisoučet za položku (*Topinka 70*), ať jde odhadnout nákup.
**Otevřené:**
- Akční cena a varianty: v návrhu má každá varianta svou cenu, ale akční cena platí jen pro výchozí variantu. Stačí to?
- Hromadné přepnutí všech na akční ceny naráz ještě potřeba je, nebo stačí po položkách?
- Vrátit se po akci na původní ceny?

### 🟢 hotovo — Podržení položky bez časovače

*Dan ověřil 25. 12. 2026 na iPadu.*

**Hotovo, když:**
1. Obsluha podrží svařák, pustí ho a 10 s nic nedělá → nabídka je pořád otevřená a objednávka prázdná. Ťukne *Přidat k objednávce* → svařák přibude jednou.
2. Na iPadu podrží dlaždici desetkrát po sobě, různě dlouho a i dvěma prsty → nabídka po puštění nikdy nezmizí a nic se samo nenamarkuje.
3. Omylem podržená dlaždice → křížek nabídku zavře a objednávka se nezmění.
4. Odemčená pokladna → podržet dlaždici, zavřít nabídku křížkem → odpočet na pruhu běží dál a po něm blikne „Zamknuto“.

**Rozhodl Dan (25. 12. 2026, po konzultaci s číšníkem):** časovač při podržení položky se ruší, další akce je jen výběrem z nabídky. Platí i pro vyprodanou položku (její nabídka se po 5 s sama zavírala). Dotaz *Zobrazit nápovědu?* odpočet má dál.

**Chyba: nabídka na iPadu někdy po puštění položky zmizí** (nahlásil Dan 25. 12. 2026)
- **Zopakováno v prohlížeči na počítači (agent), pokaždé:** (a) dlaždici drží dva prsty a postupně se zvednou; (b) prohlížeč po zvednutí prstu pošle ještě vlastní ťuknutí; (c) prst drží déle než 5 s, tedy starý časovač. Ve všech případech nabídka zmizela a položka se **namarkovala**.
- **Příčina:** `usePodrzeni` po dlouhém stisku ignoroval jen první ťuknutí, druhé už vzal jako běžné namarkování. U (b) mohlo ťuknutí trefit i volbu, která se pod prstem právě objevila.
- **Která z cest nastává na iPadu, ověřené není** (počítač dotyky iPadu neumí napodobit). Oprava zavírá všechny tři.
- **Řešení:** `src/obrazovky/podrzeni.ts`: po dlouhém stisku se ignorují všechna ťuknutí, dokud se obrazovky nedotkne nový prst. Platí i pro podržení tlačítka *Administrace* (kasa).

**Zamykání (rozhodl Dan 25. 12. 2026):** po zavření nabídky odpočet zamčení běží dál, zmizet mělo jen automatické namarkování. Dokud je nabídka otevřená, odpočet stojí jako u každé karty; po zavření pokračuje tam, kde se zastavil.
**Citlivá volba (rozhodl Dan 25. 12. 2026):** buď obsluha zadá PIN a po zavření karty běží odpočet, nebo PIN nezadá a pokladna je pořád zamčená. Třetí stav není.
*Důsledek (agent):* nabídka, kterou nikdo nezavře, nechá už odemčenou pokladnu odemčenou; Dan o tom ví.

### 🟠 ke kontrole — Import sortimentu

*Dan ověřil 23. 12. 2026: export z tabletu se načetl na počítači a sortiment sedí.*

**Hotovo, když:** Export z jednoho tabletu se načte na druhém → stejné skupiny, barvy, položky, varianty, ceny a hvězdičky; prodeje, PIN ani účet se nepřenesou. Soubor s písmeny místo ceny se odmítne celý a pokladna řekne, na kterém řádku je chyba. Po prvním prodeji import nejde.

**Rozhodl Dan (22. 12. 2026):** kromě exportu je i **import**. Příští rok si jiný barman na jiném tabletu načte loňský sortiment ze souboru, ať ho nemusí znovu ťukat.
*Návrh agenta:*
- **Jeden soubor pro obojí:** export do Excelu dostane navíc list *Sortiment* (skupiny a barvy, položky, varianty, ceny, oblíbené, pořadí) a import čte jen ten.
- Import je v administraci a **nahradí celý sortiment**; předem ukáže, co se načte. Jde jen před prvním prodejem akce.
- **Nepřenáší se** prodeje, PIN, akční ceny, vyprodáno ani **číslo účtu pro QR**. *Proč účet ne:* se starým nebo podstrčeným souborem by peníze chodily jinam.
- Poškozený soubor pokladna odmítne celý a řekne proč; nenačte půlku.
**Otevřené:** kde se loňský soubor uchová a kdo ho dá novému barmanovi?

### 🟠 ke kontrole — Obsluha: dlaždice, součet, kolik vrátit

**Hotovo, když:** Obsluha namarkuje 2 svařáky a topinku → součet 140 Kč; *Celkem*, ťukne 200 → *Vrátit 60 Kč*.

**Rozhodl Dan:** velmi **operativní, názorné a rychlé**. Položky jako barevné dlaždice podle skupiny (jídlo, alko, nealko…), obsluha jen ťuká; položky se načítají a sečtou. Na „klávesnici“ se naťuká, kolik zákazník zaplatil, a ukáže se, kolik vrátit. Zbytek obrazovky (mimo zrcadlový displej) patří obsluze na přehledná, velká a čitelná tlačítka. Tisk účtenky zatím ne.
*Telefon (možná):* 5 položek vidět hned, další po rozbalení; pořadí viz bod *Oblíbené položky*.
**K potvrzení (z návrhu):** oprava před zaplacením jde oběma cestami: ťuknutí na řádek objednávky ubere 1 kus, *Zpět* ubere naposledy přidaný.

### 🟠 ke kontrole — Výchozí sortiment na prázdném tabletu

**Hotovo, když:** nově nainstalovaná pokladna má v administraci Kofolu 30 Kč (Nealko), Rum 30 Kč a Slivovici 30 Kč (Alko) a Palačinku 50 Kč (Jídlo); po nastavení PINu jde rovnou prodávat.
**Rozhodl Dan (22. 12. 2026):** aplikace nemá být na začátku prázdná.
*Důsledky (agent):* položky jdou upravit i smazat jako každé jiné a import je nahradí. V tabletu, kde už pokladna běží, se samy neobjeví. *Smazat i sortiment* dál nechá jen skupiny.

### 🟠 ke kontrole — Nápověda k aplikaci

**Návrh Dana (23. 12. 2026):** na hlavní obrazovce je tlačítko s otazníkem. Ťuknutí na něj zeptá *Zobrazit nápovědu?*. Dotaz sám zmizí asi po 5 s a jde zavřít i tlačítkem *Ne*, kdyby se ťuklo omylem.
*Postřehy agenta:*
- Nápověda musí být **v aplikaci**, ne odkaz na web. Pokladna běží bez internetu.
- Otazník bere místo dlaždicím. Nejméně překáží v pruhu s nadpisem *Objednávka*, kde je teď tlačítko *Administrace*. Na telefonu tam ale místo skoro není.
**Kdo ji čte (Dan 23. 12. 2026):** obojí, brigádník u pultu i ten, kdo akci chystá.
**Rozhodl Dan (23. 12. 2026), podle návrhu agenta:** jedna nápověda ve dvou částech, obě jde číst bez PINu (čtení nic nezmění).
- **U pultu:** jedna obrazovka bez posouvání, krátké věty: namarkovat, zaplatit hotově / QR, opravit před zaplacením (řádek objednávky, *Zpět*), opravit po zaplacení (had), co znamená pruh *Odemčeno* a *Akce je uzavřená*. Otevře ji otazník na hlavní obrazovce.
- **Příprava akce:** delší, posouvá se: PIN, sortiment a import, účet pro QR a zkušební kód, počáteční stav kasy, export, uzavření a nová akce, loňská data, aktualizace. Otevře ji otazník v administraci, z části *U pultu* se na ni dá přepnout.
- Zavírá se tlačítkem *Zavřít*, nic se neodpočítává. Rozdělanou objednávku nechá.
*Stavba (agent):* otazník je v pruhu *Objednávka*, v administraci tlačítko *Nápověda* (bez dotazu, tam se omylem neťuká). Odpočet dotazu běží na volbě *Ne*. Texty jsou v `src/obrazovky/Napoveda.tsx`; když se změní chování, musí se změnit i tam. Na telefonu se část *U pultu* posouvá.
**Hotovo, když:** brigádník ťukne na otazník → *Zobrazit nápovědu?* → bez ťuknutí za 5 s zmizí; *Ano* ukáže část *U pultu* a po *Zavřít* je objednávka beze změny. V administraci otazník ukáže *Příprava akce*.

### 🟠 ke kontrole — Psaní na připojené klávesnici

**Hotovo, když:** na kartě *Zadej PIN* napíšu PIN na klávesnici → otevře se administrace. Po *Celkem* napíšu 200 → ukáže se, kolik vrátit, a Enter udělá *Zaplaceno*.
**Rozhodl Dan (23. 12. 2026):** PIN a částka od zákazníka jdou psát i na klávesnici připojené k tabletu nebo počítači, ať je to rychlejší.
**Zvolil agent (Dan opraví):** platí to pro všechny částky na číselníku (akční cena, varianta, nová cena, výběr a vklad). Číslice horní řady fungují i na české klávesnici bez Shiftu. *Backspace* maže, *Esc* zavře kartu, *Enter* potvrdí částku. *Enter* zaplatí jen hotovost a jen se zadanou částkou. *Proč:* dvojí Enter omylem by zapsal nezaplacený prodej a u QR musí obsluha napřed vidět telefon zákazníka.

### 🟢 hotovo — Rychlé ťukání

*Dan ověřil na Androidu 22. 12. 2026 („je skvěle rychlé“).*

**Hotovo, když:** tři rychlá ťuknutí na *Rum* (jedním prstem i střídavě dvěma palci) → v objednávce jsou 3 rumy; rychle zadaný PIN se zapíše celý.
**Rozhodl Dan (22. 12. 2026):** animace nesmí zdržovat, žádné ťuknutí se nesmí ztratit.
*Příčina (agent, zopakováno v Chromiu s dotykem):* prohlížeč zahodí ťuknutí, když druhý prst dopadne dřív, než se první zvedne, nebo když prst po skle kousek ujede. Animace sama ťuknutí neblokovala. Pokladna proto dotyk vyhodnocuje sama pro každý prst (`src/obrazovky/tuknuti.ts`) a animace jsou zkrácené na desetinu sekundy a míň.
*Důsledky (agent):* prst smí tlačítko při zvednutí přesáhnout o 20 px; v seznamech, které se posouvají (had, objednávka), je pohyb nad 10 px posunutí. Zvětšování obrazovky dvěma prsty na pokladně nefunguje. Administrace se chová po staru.

### 🟢 hotovo — Zrušení celé objednávky z hada

*Dan ověřil 23. 12. 2026 na Androidu: všechny vrácené částky i stav kasy seděly.*

**Hotovo, když:** zaplacené 2 svařáky a topinka, v hadovi ťuknutí na *140 Kč* → *Zrušit celou objednávku* → *Vrátit 140 Kč*; objednávka z hada zmizí, ve statistice ani v kase po ní nic nezůstane, v exportu jsou tři kusy na listu *Zrušené*.
**Rozhodl Dan (22. 12. 2026):** ťuknutí na cenu v hadovi zruší příslušnou objednávku celou.
**Zvolil agent (Dan opraví):** mezi ťuknutím a zrušením je jedno potvrzení, stejně jako u položky. *Proč:* zrušení nejde vrátit a had je hned vedle dlaždic. Zruší se i kusy s upravenou cenou, které v hadovi vidět nejsou, a vrátí se to, co za ně zákazník opravdu zaplatil. U QR jde vratka z kasy, po uzavření akce zrušit nejde.

### 🟢 hotovo — Had posledních položek: oprava po zaplacení

*Dan ověřil 23. 12. 2026 na Androidu: všechny vrácené částky i stav kasy seděly.*

**Hotovo, když:** Zaplacené 3 svařáky, v hadovi *Zrušit položku* → *Vrátit 50 Kč*, ve statistice jsou 2. *Upravit cenu* na 30 → *Vrátit 20 Kč*, prodej zůstane s cenou 30 a příznakem, z hada zmizí.
**Zvolil agent, ať se dá stavět (Dan opraví):** Had drží posledních 20 zákazníků, starší objednávka se opravit nedá.

**Rozhodl Dan:** v řádku dole na obrazovce běží poslední namarkované položky s oddělovačem mezi zákazníky. Ťuknutí na položku nabídne *úprava ceny* nebo *zrušení*; po úpravě položka z hada zmizí. Pokladna ukáže, **kolik zákazníkovi vrátit**. Oprava opraví i evidenci prodeje, ať přehled sedí s kasou.
*Scénář:* obsluha namarkuje 3 svařáky a 1 slivovici, zákazník zaplatí, pak se zjistí, že chtěl jen 2 svařáky. Obsluha ťukne v hadovi na jeden svařák → *zrušení* → pokladna ukáže, kolik vrátit (cena jednoho svařáku), prodej toho svařáku zmizí ze statistiky.
**Úprava ceny (rozhodl Dan 22. 12. 2026):** položka zmizí z hada, ale prodej **zůstane v evidenci** s novou cenou (např. 50 → 30 Kč) a příznakem *upraveno*; pokladna ukáže rozdíl. Z evidence odebírá jen *Zrušit položku*.
*Důsledek (agent):* upravenou položku už podruhé opravit nejde, protože v hadovi není.
**Otevřené:** kolik položek nebo zákazníků had drží; jde opravit i starší objednávka, která už z hada vypadla?

### 🟠 ke kontrole — Zrcadlový displej pro zákazníka

**Hotovo, když:** Obsluha ťukne na svařák → zákazník čte vzhůru nohama otočené *Svařák 50 Kč*; po *Celkem* pruh zezelená a ukáže celou částku. Na telefonu pruh není.

**Rozhodl Dan:** zapíná se volbou, **jen na tabletu**. Malý pruh obrazovky otočený o 180° k zákazníkovi přes pult. Po ťuknutí na položku ukáže její cenu (šedě); po stisku součtu (*Celkem*) celková částka **zezelená**, i pro obsluhu: jasná indikace částky k zaplacení. Podoba se doladí.

### 🟢 hotovo — Platba: hotovost a QR

*Dan ověřil 22. 12. 2026 na tabletu: platba QR proběhla v pořádku. QR ťuknutím na zákaznický displej i návrat tlačítkem Hotovost fungují.*

**Hotovo, když:** Po *Celkem* ťuknutí na zákaznický displej ukáže QR; bankovní aplikace z něj přečte správný účet i částku. Prodej se zapíše jako QR až po *Zaplaceno QR*. Bez platného účtu se QR nikde nenabízí.

**Rozhodl Dan:** platba kartou nebude. **Platba QR kódem** se nabídne ťuknutím na zákaznický displej: ukáže se QR kód s částkou. Zaplacení **potvrdí obsluha** (podívá se na displej zákazníkova telefonu); teprve pak se prodej zapíše jako QR. Hotovost a QR se ve statistice evidují zvlášť.
*Návrh agenta:* česká QR platba (formát SPD: číslo účtu, částka, zpráva) se vygeneruje i bez internetu.
**Bez účtu se QR nenabízí (rozhodl Dan 22. 12. 2026):** když v administraci není platný účet, tlačítko *Platba QR* není vidět a ťuknutí na zrcadlový displej nic neudělá. *Důsledek (agent):* totéž platí pro účet s překlepem; na ten upozorní administrace červeně u čísla účtu.
**K potvrzení (z návrhu):**
- Nedokončená QR platba: tlačítko *Hotovost* vrátí na placení hotově.
- QR jde vyvolat i tlačítkem *Platba QR* na obrazovce placení, nejen přes zrcadlový displej (na telefonu žádný není).
- V administraci (pod PINem) se zadá číslo účtu nebo IBAN, jméno příjemce, variabilní symbol a zpráva. Pokladna zkontroluje číslo účtu a ukáže **zkušební QR kód na 1 Kč** k naskenování. Bez platného účtu QR platba nejde.

### 🟠 ke kontrole — Evidence a statistika

*Dan ověřil 22. 12. 2026 na Androidu: export do Excelu jde a tržba sedí.*

**Hotovo, když:** Po prodeji 2 svařáků hotově a 1 čaje QR je v exportu na listu *Prodeje* tři řádky a *Souhrn* sedí na korunu s administrací.
**Zvolil agent, ať se dá stavět (Dan opraví):** Export jde udělat kdykoli, i během akce. Zrušené prodeje jsou na zvláštním listu, do součtů se nepočítají.

**Rozhodl Dan:** evidence **po položkách**, ne po nákupech. **Každý záznam = položka + cena, za kterou se prodala + způsob platby.** Z toho jde spočítat kusy i tržbu, i když se ceny během akce mění (akční ceny, opravy). Statistika po akci **podle skupin i položek**; **export do tabulky Excel**, ať jde porovnat s dalším rokem. Formát srozumitelný člověku i AI (další zpracování, třeba grafy přes AI).
*Návrh agenta:* list *Prodeje* s plochou tabulkou, řádek = jeden prodej (čas, skupina, položka, cena, platba, zrušeno/upraveno), bez sloučených buněk; list *Souhrn* podle skupin a položek (kusy, tržba, z toho hotovost / QR, z toho za akční cenu).
**Otevřené:** jde export udělat i průběžně (pojistka proti ztrátě dat), nebo jen na konci?

### 🟠 ke kontrole — Kdo smí upravit sortiment během akce

**Hotovo, když:** Bez PINu nejde otevřít administrace ani použít volby kontextové nabídky kromě *Přidat k objednávce*. Po prvním prodeji je PIN jen ke čtení, po uzavření akce jde změnit.

*Otázka agenta (21. 12. 2026):* ve frontě se dá omylem ťuknout do editoru a změnit cenu nebo smazat položku. Smí sortiment upravit každý, kdo drží tablet, nebo je editor za zámkem (PIN, dlouhé podržení)?
**Rozhodl Dan (21. 12. 2026):** úprava sortimentu je chráněná **PINem**. PIN se nastaví **před prvním záznamem** (prodejem) akce a pak už **nejde změnit až do uzavření akce**; do té doby je v administraci **jen ke čtení** (22. 12. 2026).
*Proč (výklad agenta):* PIN pevný po celou akci = nikdo ho během akce nepřenastaví a nezamkne ostatní.
**Zapomenutý PIN (rozhodl Dan):** nouzová cesta **není**, PIN se musí předat. Při nastavení PINu pokladna obsluhu **upozorní, ať ho sdělí někomu, kdo zůstane do konce akce** (většinou někdo z další obsluhy).
**Co PIN zamyká (rozhodl Dan):** administraci, volby kontextové nabídky (kromě *Přidat k objednávce*), výběr / vklad do kasy a *Připsat k uzavřené akci*. **Bez PINu** (pro každého) zůstává oprava chybného markování v hadovi.
**Export (rozhodl Dan 22. 12. 2026):** jen v administraci, tedy **pod PINem**. Nahrazuje dřívější „export bez PINu“.

### 🟢 hotovo — Konec akce: co s daty po exportu

*Dan ověřil 23. 12. 2026 na Androidu: prodej po uzavření se nezapíše, Připsat akci po dalším prodeji znovu otevře. Smazat loňská data šlo až po potvrzeném exportu.*

**Hotovo, když:** Uzavřená akce: prodej se spočítá, ale nezapíše. Indikátor → PIN → *Připsat* → po dalším prodeji „Akce je znovu otevřená“. Smazat loňská data bez aktuálního exportu nejde, ani když po exportu přibyl prodej.
**Zvolil agent, ať se dá stavět (Dan opraví):** Uzavřená akce jde exportovat znovu. Opravy v hadovi po uzavření nejdou (napřed *Připsat*), ať se hotová evidence nemění bez PINu. Další akce začíná tlačítkem *Začít novou akci* u uzavřené akce: sortiment zůstane, zadá se nový název, PIN a stav kasy, stará akce se přesune do *Loňských dat*. *Smazat i sortiment?* se nabídne jen dokud nová akce nemá prodej. Po exportu se pokladna zeptá, jestli soubor v tabletu opravdu je; teprve potom platí jako pořízený.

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

### 🟢 hotovo — Pokladní hotovost: počáteční stav kasy

*Dan ověřil 23. 12. 2026 na Androidu i Beru z kasy.*

*Dan ověřil 23. 12. 2026: počáteční stav, prodej a vratky v kase sedí.*

**Hotovo, když:** Počátek 2 000, prodej 140 hotově, *Beru z kasy* 500 → *V kase má být 1 640 Kč*.

*Otázka agenta:* zadává se na začátku, kolik je v kase drobných, aby šlo na konci porovnat hotovostní tržbu se skutečným obsahem kasy?
**Rozhodl Dan (21. 12. 2026):** ano, pokladna zná **počáteční stav kasy**. *(Výklad agenta, k potvrzení: na konci ukáže, kolik má v kase být = počáteční stav + tržba v hotovosti, a obojí jde do exportu.)*
**Výběr a vklad během akce (rozhodl Dan 21. 12. 2026):** **dlouhý stisk tlačítka, kterým se jde do administrace**, nabídne **Beru z kasy** / **Přidávám do kasy** (zadá se částka). Očekávaný stav kasy na konci s nimi počítá.
Výběr i vklad **chtějí PIN** (rozhodl Dan).
**K potvrzení (z návrhu):** počáteční stav se zadává v administraci a jde kdykoli přepsat. Výběr a vklad jdou zapsat i přímo v administraci.

### 🟢 hotovo — Položka zdarma

*Dan ověřil 23. 12. 2026 na Androidu i zamknutí ťuknutím na pruh.*

*Dan ověřil 23. 12. 2026 na Androidu: zdarma, zamykání, akční cena i vyprodáno se chovají správně. Z toho vzešlo 15 s a zamykání pruhem.*

**Hotovo, když:** Projdou čtyři scénáře zamykání níž; po zadání PINu ťuknu na pruh s odpočtem → blikne „Zamknuto“ a další volba chce PIN znovu; svařák zdarma je v exportu jako kus za 0 Kč.

*Otázka agenta:* jak zapsat svařák pro pomocníka nebo ochutnávku: položka za 0 Kč (počítá se do kusů), nebo se neeviduje vůbec?
**Rozhodl Dan (21. 12. 2026):** v kontextové nabídce (dlouhý stisk dlaždice) je volba **Položka zdarma**, chce **PIN**. Odemčení platí pro rozpracovanou objednávku; **po stisku Součet (*Celkem*) se znovu zamkne**.
*Návrh agenta:* zdarma vydaný kus se eviduje jako prodej za 0 Kč s příznakem *zdarma*; ve statistice se počítá do kusů (kvůli nákupu), v souhrnu zvlášť sloupec *z toho zdarma*.
**Zamykání PINem (rozhodl Dan 21. 12. 2026), scénáře:**
1. Svařák → dlouhý stisk → *Položka zdarma* → PIN. K tomu topinka → *Položka zdarma* → **PIN už nechce** (odemčeno).
2. Objednávka jen ze zdarma položek (0 Kč) → **Celkem** → výdej se rovnou zapíše **bez obrazovky placení** a **blikne „Zamknuto“** (potvrzeno 22. 12. 2026).
3. Nic nenamarkováno → **Celkem** → **blikne „Zamknuto“** (ruční zamknutí). Totéž udělá **ťuknutí na pruh s odpočtem**, i když je objednávka rozpracovaná; ta zůstane (rozhodl Dan 23. 12. 2026, mění rozhodnutí z 22. 12., že jediná cesta je *Celkem*).
4. Namarkováno cokoli za peníze → **Celkem** ukončuje objednávku jako obvykle (a zamyká).
Tlačítko se jmenuje **Celkem**.
Pravidlo *Celkem zamyká* platí stejně pro akční ceny i varianty (rozhodl Dan).
**Malý administrační režim (rozhodl Dan 21. 12. 2026):** stav po odemčení PINem pro volby kontextové nabídky (zdarma, akční cena, varianta). Kromě *Celkem* se ukončí i **po 15 s nečinnosti** (původně 10 s, po zkoušce na tabletu upravil Dan 23. 12. 2026): na displeji blikne „Zamknuto“. Co už bylo změněné, zůstává; nic se nevrací.
*Scénář:* změním akční cenu, 15 s nic nedělám → blikne „Zamknuto“, akční cena platí.
*Důsledek (agent):* kdo dá svařák zdarma a pak 15 s hledá topinku, zadá PIN znovu.
**Administrace a zamykání (rozhodl Dan):** v (velké) administraci se nad věcmi přemýšlí, proto **žádný časový limit**; zamkne se až potvrzením **Uložit**.

### 🟢 hotovo — Vyprodáno

*Dan ověřil 23. 12. 2026 na Androidu.*

**Hotovo, když:** Obsluha dá klobásu *Vyprodáno* → dlaždice zašedne a ťuknutí nic nenamarkuje; *Na skladě* to vrátí.

*Otázka agenta:* když dojde zboží, jde dlaždici dočasně zašednout nebo skrýt, aby se omylem neprodávala?
**Rozhodl Dan (21. 12. 2026):** volba **Vyprodáno** v kontextové nabídce (tedy pod PINem). *Návrh agenta:* dlaždice zašedne a ťuknutí na ni nic nenamarkuje.
**Zrušení a export (rozhodl Dan):** volba je **přepínač Vyprodáno / Na skladě** v kontextové nabídce. **Do exportu se vyprodání nezapisuje.**

### 🟠 ke kontrole — Oblíbené položky (hvězdička)

*Dan ověřil 23. 12. 2026 na tabletu: přeskládání až po zaplacení. Zbývá telefon.*

**Hotovo, když:** Hvězdička u grogu během rozpracované objednávky → dlaždice se přeskládají až po zaplacení. Na telefonu jsou oblíbené mezi prvními pěti.

*Přišlo z návrhu vzhledu (22. 12. 2026), Dan chce zapsat.* Položka může být **oblíbená**: označí se hvězdičkou v administraci nebo volbou *Oblíbená / Zrušit oblíbenou* v kontextové nabídce (pod PINem).
- Oblíbené stojí **na začátku své skupiny** a nikdy se neschovají pod šipku, když se dlaždice nevejdou.
- Když se oblíbenost změní během rozpracované objednávky, dlaždice se **přeskládají až po zaplacení** (blikne „Přeskládá se po zaplacení“), ať obsluze neuskočí pod prstem.
- Administrace ukazuje, kolik oblíbených se na displej vejde; při přebytku varuje.
**Telefon (rozhodl Dan 22. 12. 2026):** pět míst dostanou **napřed oblíbené**, zbylá se doplní **podle četnosti** prodeje; pak dlaždice *Další položky*. *Návrh agenta:* pořadí se přepočítá jen po zaplacení; při víc než pěti oblíbených rozhoduje pořadí v administraci.

### 🟢 hotovo — Počet prodaných kusů v administraci

*Dan ověřil 23. 12. 2026 na Androidu.*

**Hotovo, když:** Po prodeji 2 topinek, z toho jedné poloviční, je u topinky *Prodáno 2×*; po zrušení jedné *1×*.
**Zvolil agent, ať se dá stavět (Dan opraví):** U položky je součet všech variant, po variantách je to v exportu. Zrušené kusy se odečítají.

*Přišlo z návrhu vzhledu (22. 12. 2026), Dan chce zapsat.* U každé položky v administraci je **„Prodáno N×“** (z prodejů aktuální akce). Souhrn v administraci ukazuje i tržbu celkem, z toho hotově / QR, vydáno zdarma (ks), výběry a vklady, **V kase má být** a tři nejprodávanější.
**Otevřené:** počítají se varianty u položky dohromady, nebo zvlášť (ve statistice jsou zvlášť)? Odečtou se zrušené kusy z hada (návrh je odečítá)?

### 🟠 ke kontrole — Další chování, které přinesl návrh vzhledu

**Hotovo, když:** Chování 1–8 funguje na běžící aplikaci tak, jak je popsané.

*Agent vytáhl z návrhu ([docs/design/](design/README.md)) 22. 12. 2026. Nic z toho není rozhodnuté; Dan potvrdí, nebo škrtne. Co patří k jinému bodu, je zapsané tam jako „K potvrzení (z návrhu)“.*
1. **Přetékání dlaždic:** co se nevejde, schová se na konec skupiny pod úzkou dlaždici se šipkou *+N*; rozvinutá skupina zůstane otevřená do zaplacení.
2. **Počet kusů na dlaždici:** dlaždice ukazuje, kolikrát je v rozpracované objednávce (*2×*).
3. **Placení hotově:** rychlá tlačítka 100 / 200 / 500 / 1000 / 2000 a *Přesně*; když zákazník dal méně, ukáže se *Chybí* a *Zaplaceno* nejde. Po zaplacení zůstane *Poslední zákazník: vrátit X Kč*.
4. **Oprava v hadovi:** po zvýšení ceny ukáže *Doplatit*. Vratka u QR objednávky se bere **z kasy** (zapíše se jako výběr).
5. **Odemčeno:** nad dlaždicemi je lišta *Odemčeno, zamkne se za X s*. Odpočet se obnoví po každé akci (i po namarkování), během otevřené karty stojí.
6. **Administrace jde otevřít jen při prázdné objednávce** (tlačítko je jinak skryté); totéž platí pro *Beru z kasy / Přidávám do kasy*.
7. **V administraci:** název akce, zapnutí zrcadlového displeje, pořadí položek šipkami, mazání položky s *Vrátit zpět*, *Vyprodáno / Na skladě* i tady.
8. **Telefon, *Další položky*:** celý sortiment jako posuvný seznam přes většinu obrazovky; zpět tlačítkem *Jen nejčastější*.
