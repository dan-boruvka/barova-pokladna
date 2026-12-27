# Chování: hotová pravidla a důvody

Pravidla, která Dan ověřil (🟢), a proč jsou taková. Číslo pravidla se nemění, dá se na něj odkázat. Co se teprve zkouší, je v [rozpracovano.md](rozpracovano.md), soupis funkcí v [prehled/funkce.md](prehled/funkce.md), pojmy v [pojmy.md](pojmy.md).

## P. Podržení položky

*Ověřil Dan 25. 12. 2026 na iPadu. Kód: `usePodrzeni` v `src/obrazovky/podrzeni.ts`, `Karta.tsx`, testy `testy/podrzeni.test.ts`.*

- **P1. Kontextová nabídka nemá časovač.** Zůstane otevřená, dokud obsluha nevybere volbu nebo ji nezavře křížkem. Platí i pro vyprodanou položku. *Proč:* rozhodl Dan po konzultaci s číšníkem; dřív se položka po 5 s namarkovala sama. Dotaz *Zobrazit nápovědu?* odpočet má dál.
- **P2. Po dlouhém stisku se ignorují všechna ťuknutí, dokud se obrazovky nedotkne nový prst.** Platí i pro podržení tlačítka *Administrace*. *Proč:* druhý prst nebo vlastní ťuknutí prohlížeče nabídku zavíraly a položku markovaly. Která z cest nastávala na iPadu, ověřené není, pravidlo zavírá všechny.
- **P3. Křížek nabídku zavře a objednávku nezmění.**
- **P4. Otevřená nabídka odpočet zamčení zastaví, po zavření pokračuje tam, kde stál.** *Důsledek:* nabídka, kterou nikdo nezavře, nechá už odemčenou pokladnu odemčenou; Dan o tom ví.
- **P5. Citlivá volba má jen dva stavy:** buď obsluha zadá PIN a po zavření karty běží odpočet, nebo PIN nezadá a pokladna je pořád zamčená.

## K. Klávesnice na obrazovce a otáčení tabletu

*Ověřil Dan 25. 12. 2026 na iPadu i Androidu. Kód: `src/obrazovky/posun.ts` a `Obrazovka` v `src/App.tsx`, testy `testy/posun.test.ts`. Pravidla K1 až K4 platí jen na iPadu (pozná se podle `navigator.standalone`), kromě vrácení okna v K1, které běží všude.*

- **K1. Po schování klávesnice se okno vrátí na začátek.** *Proč:* iPad při psaní posune celé okno a po schování klávesnice ho nechal posunuté: chyběla lišta s *Uložit* a dole zůstal tmavý pruh. Rozměry navíc hlásí se zpožděním (otevřená chyba [WebKit 254861](https://bugs.webkit.org/show_bug.cgi?id=254861)), proto se okno kontroluje třikrát během první sekundy.
- **K2. Po schování klávesnice pokladna zruší výběr pole a stránku překreslí.** Napsaný text a místo v seznamu zůstanou, k dalšímu psaní se do pole ťukne znovu. *Proč:* iPad nechává pole vybrané a s vybraným polem se překreslit nedá, zmizel by kurzor. Na Androidu pole zůstane zvýrazněné, je to záměrný rozdíl.
- **K3. Dokud se píše, okno se nehýbe,** ani při přechodu z pole do pole. *Proč:* pole by skočilo pod klávesnici.
- **K4. Stránka na iPadu má nejvyšší zvětšení 1** a přiblížení, které zbude po otočení, se zruší. *Proč:* iPad po otočení nechal správně rozloženou stránku přiblíženou 1,34× a vpravo ji uřízl. *Důsledek:* pokladnu na iPadu nejspíš nejde zvětšit prsty.
- **K5. Rozložení se během psaní nemění, po něm se přeměří** (po opuštění pole a při přechodu na jinou obrazovku). *Proč:* po otočení tabletu během psaní zůstávala pokladna rozložená pro starou výšku.
- **K6. `#app` se neukotvuje přes `position: fixed`.** *Proč:* iPadOS 26 má hlášené chyby právě u ukotvených prvků po schování klávesnice a ukotvení by zasáhlo i Android a tisk ceníku.

**Známý zbytek:** na šířku se může pruh ukázat při prvním schování klávesnice, otočení ho opraví. Dan rozhodl nechat to být (25. 12. 2026): hrozí jen po psaní v administraci, u pultu nevadí. Příčina není známá, naměřené rozměry jsou v pořádku. Kdyby se to mělo řešit znovu, výpis měření okna pro iPad je v commitu 7ca2b62 (`mereni` v `posun.ts`, `MereniOkna` v `Administrace.tsx`). Klávesnici iPadu počítač napodobit neumí, zkouší se jen na iPadu.

## T. Rychlé ťukání

*Ověřil Dan 22. 12. 2026 na Androidu. Kód: `zapniRychleTukani` v `src/obrazovky/tuknuti.ts`.*

- **T1. Žádné ťuknutí se nesmí ztratit.** Každý prst ťuká sám za sebe, i když se dotyky překryjí. Platí na pokladně, tedy i pro PIN a číselník; administrace reaguje po staru. *Proč:* prohlížeč ťuknutí zahodí, když druhý prst dopadne dřív, než se první zvedne, nebo když prst kousek ujede.
- **T2. Prst smí při zvednutí tlačítko přesáhnout o 20 px.** V seznamech, které se posouvají (had, objednávka), je pohyb nad 10 px posunutí, ne ťuknutí.
- **T3. Animace nesmí zdržovat,** trvají desetinu sekundy a míň.

*Důsledek:* zvětšování obrazovky dvěma prsty na pokladně nefunguje.

## H. Had: oprava po zaplacení

*Ověřil Dan 23. 12. 2026 na Androidu, seděly všechny vrácené částky i stav kasy. Kód: `src/logika/evidence.ts` (`had`, `zrusProdej`, `upravCenu`, `zrusObjednavku`), testy `testy/pokladna.test.ts`, oddíl „had“.*

- **H1. Opravovat smí každý, bez PINu.** *Proč:* chybné markování se řeší hned u pultu.
- **H2. *Zrušit položku*:** pokladna ukáže, kolik vrátit, kus zmizí z hada, ze statistiky i z kasy. V exportu zůstane na listu *Zrušené*. *Příklad:* zaplacené 3 svařáky, zákazník chtěl 2 → *Zrušit položku* → *Vrátit 50 Kč*.
- **H3. *Upravit cenu*:** prodej zůstane v evidenci s novou cenou a příznakem *upraveno*, z hada zmizí a pokladna ukáže rozdíl. *Příklad:* 50 → 30 Kč, *Vrátit 20 Kč*. *Důsledek:* samotný upravený kus už podruhé opravit nejde, protože v hadovi není.
- **H4. Ťuknutí na cenu objednávky nabídne *Zrušit celou objednávku*.** Zruší se i kusy s upravenou cenou, které v hadovi vidět nejsou, a vrátí se to, co za ně zákazník opravdu zaplatil.
- **H5. Mezi ťuknutím do hada a zrušením je vždy jedno potvrzení** (zvolil agent). *Proč:* zrušení nejde vzít zpátky a had je hned vedle dlaždic.
- **H6. Vratka u platby QR jde z kasy** a zapíše se mezi pohyby kasy jako oprava QR platby. *Proč:* prodej v hotovosti nebyl, ale peníze z kasy ubydou.
- **H7. Had drží posledních 20 zákazníků** (`DELKA_HADA`; potvrdil Dan 27. 12. 2026). Starší objednávka se opravit nedá.
- **H8. Po uzavření akce oprava nejde,** napřed se musí akce znovu otevřít ([U3](#u-uzavření-akce-a-loňská-data)). *Proč:* hotová evidence se nemá měnit bez PINu. Potvrdil Dan 27. 12. 2026.

## Q. Platba: hotovost a QR

*Ověřil Dan 22. 12. 2026 na tabletu skutečnou bankovní aplikací. Kód: `src/logika/qr.ts`, `zaplatQr` a `zaplaceno` v `src/stav/pokladna.ts`, testy „QR platba“ v `testy/soubory.test.ts` a „markování a placení“ v `testy/pokladna.test.ts`.*

- **Q1. Platí se hotově, nebo QR kódem. Platba kartou není.** Hotovost a QR se evidují zvlášť.
- **Q2. QR kód vyvolá ťuknutí na zákaznický displej, nebo tlačítko *Platba QR* na obrazovce placení.** *Proč obojí:* na telefonu zákaznický displej není.
- **Q3. Prodej se jako QR zapíše až po *Zaplaceno QR*.** Obsluha napřed uvidí platbu v telefonu zákazníka; pokladna sama nepozná, že peníze přišly.
- **Q4. Nedokončenou platbu QR vrátí tlačítko *Hotovost* na placení hotově.**
- **Q5. Bez platného účtu se QR nikde nenabízí:** tlačítko není vidět a ťuknutí na zákaznický displej nic neudělá. Účet s překlepem (nesedí kontrolní součet) se počítá jako neplatný a administrace na něj upozorní červeně.
- **Q6. Účet se zadává v administraci:** číslo účtu nebo český IBAN, jméno příjemce, variabilní symbol a zpráva. U platného účtu se ukáže zkušební QR kód na 1 Kč.
- **Q7. QR kód (český formát SPD) vzniká v tabletu, bez internetu.**

## Z. Položka zdarma a zamykání

*Ověřil Dan 23. 12. 2026 na Androidu. Kód: `odemkni`, `zamkni`, `celkem` a `proved` v `src/stav/pokladna.ts`, testy „PIN a zamykání“ v `testy/pokladna.test.ts`. Související pravidla: P4 a P5 výš.*

- **Z1. *Položka zdarma* je v kontextové nabídce a chce PIN.** Zapíše se jako prodej za 0 Kč s příznakem *zdarma*: do kusů se počítá, v exportu má vlastní sloupec. *Proč:* kvůli nákupu na příště je potřeba vědět, kolik se toho vydalo.
- **Z2. PIN se zadá jednou, další položky ho nechtějí** (malý administrační režim). Platí pro všechny volby kontextové nabídky pod PINem. Do administrace a na výběr nebo vklad do kasy je PIN potřeba i tak. *Příklad:* svařák zdarma → PIN, k tomu topinka zdarma → bez PINu.
- **Z3. Zamkne *Celkem*, ťuknutí na pruh s odpočtem, nebo 15 s nečinnosti** (`NECINNOST_MS`). Pokaždé blikne „Zamknuto“. *Proč 15 s:* původních 10 s bylo při zkoušce na tabletu málo. *Důsledek:* kdo dá svařák zdarma a pak 15 s hledá topinku, zadá PIN znovu.
- **Z4. Zamknutí nic nevrací.** Nastavená akční cena platí dál a rozpracovaná objednávka zůstane.
- **Z5. Objednávka jen ze zdarma položek se po *Celkem* rovnou zapíše,** bez obrazovky placení. *Celkem* u prázdné objednávky odemčenou pokladnu jen zamkne.
- **Z6. Administrace nemá časový limit,** zamkne ji až *Uložit*. *Proč:* v administraci se nad věcmi přemýšlí.

## V. Vyprodáno

*Ověřil Dan 23. 12. 2026 na Androidu. Kód: `markuj` a `proved` v `src/stav/pokladna.ts`, vzhled v `src/obrazovky/Dlazdice.tsx`.*

- **V1. *Vyprodáno / Na skladě* je přepínač v kontextové nabídce pod PINem;** stejný je v administraci u položky.
- **V2. Vyprodaná dlaždice má šedý pruh s nápisem *Vyprodáno* a ťuknutí nic nenamarkuje,** jen blikne „Vyprodáno“. Šipka variant zmizí a z kontextové nabídky zmizí *Přidat k objednávce* i *Položka zdarma*. *Proč i zdarma:* prostě už není (rozhodl a ověřil Dan 27. 12. 2026). *Důsledek:* kus, který byl v rozpracované objednávce dřív, než se položka označila za vyprodanou, v ní zůstane.
- **V3. Do exportu se vyprodání nezapisuje.**

## C. Peníze v kase

*Ověřil Dan 23. 12. 2026 na Androidu. Kód: `prehled` v `src/logika/evidence.ts`, `pohyb` v `src/stav/pokladna.ts`, testy „kasa“ v `testy/pokladna.test.ts`.*

- **C1. *V kase má být* = počáteční stav + tržba hotově + vklady − výběry − vratky z QR plateb** ([H6](#h-had-oprava-po-zaplacení)). *Příklad:* počátek 2 000, prodej 140 hotově, *Beru z kasy* 500 → 1 640 Kč. Číslo je v administraci i v exportu.
- **C2. Počáteční stav se zadává v administraci a jde kdykoli přepsat;** *V kase má být* se hned přepočítá.
- **C3. *Beru z kasy* a *Přidávám do kasy* nabídne podržení tlačítka *Administrace*, pokaždé na PIN.** Zapsat je jde i přímo v administraci.

## N. Počet prodaných kusů v administraci

*Ověřil Dan 23. 12. 2026 na Androidu. Kód: `prehled` v `src/logika/evidence.ts`, `Souhrn` v `src/obrazovky/Administrace.tsx`.*

- **N1. U každé položky je *Prodáno N×* z aktuální akce, varianty dohromady** (potvrdil Dan 27. 12. 2026). Po variantách je to v exportu.
- **N2. Zrušené kusy se odečítají,** kusy zdarma se počítají.
- **N3. Souhrn nahoře ukazuje** *V kase má být*, tržbu celkem, z toho hotově a QR, kusy vydané zdarma, počáteční stav kasy, výběry a vklady a tři nejprodávanější položky.

## U. Uzavření akce a loňská data

*Ověřil Dan 23. 12. 2026 na Androidu. Kód: `src/logika/akce.ts`, `uzavri`, `pripsat` a `potvrdExport` v `src/stav/pokladna.ts`, testy „konec akce“ v `testy/pokladna.test.ts`.*

- **U1. Uzavření je samostatný krok v administraci,** export ho neprovede. Data uzavřené akce v tabletu zůstanou a jdou exportovat znovu.
- **U2. Po uzavření pokladna dál počítá, ale prodeje nezapisuje** a nahoře svítí pruh *Akce je uzavřená, prodeje se nezapisují*. *Důsledek:* peníze z takového prodeje jsou v kase, ale ne v *V kase má být*, takže kasa „přebývá“.
- **U3. Ťuknutí na ten pruh → PIN → *Připsat k uzavřené akci* akci znovu otevře.** Po prvním připsaném prodeji pokladna ohlásí „Akce je znovu otevřená“ a zapisuje, dokud akci někdo znovu neuzavře.
- **U4. Loňská data jde smazat jen s aktuálním exportem.** Aktuální je, když obsluha potvrdila, že soubor v tabletu má, a evidence se od té doby nezměnila. **Blokující kontrola** (`smazLonskou`), test se jmenuje BLOKUJÍCÍ. *Proč:* jinak by šly prodeje ztratit bez náhrady.
- **U5. *Smazat loňská data* smaže prodeje a statistiku té akce.** Pak se pokladna zeptá, jestli smazat i sortiment; ano smaže položky a nechá skupiny. Dotaz na sortiment přijde, jen dokud nová akce nemá prodej (zvolil agent).
- **U6. Další akce začíná tlačítkem *Začít novou akci* u uzavřené akce** (potvrdil Dan 27. 12. 2026). Sortiment zůstane, akční ceny a vyprodáno se zruší, název, PIN a počáteční stav kasy se zadají znovu. Stará akce se přesune do *Loňských dat* a připsat do ní už nejde.

## G. Tlačítka skupin nad dlaždicemi

*Ověřil Dan 27. 12. 2026. Kód: `src/logika/rozlozeni.ts`, `TlacitkaSkupin` v `src/obrazovky/Dlazdice.tsx`, `vyberSkupinu` v `src/stav/pokladna.ts`, testy `testy/rozlozeni.test.ts`.*

- **G1. Když se sortiment nevejde celý, jsou nad dlaždicemi tenká tlačítka skupin v jejich barvách.** Když se vejde, tlačítka nejsou. *Proč:* rozhodl Dan po konzultaci se zkušeným číšníkem. Nahradila šipku *+N* na konci skupiny, dvě cesty k témuž by mátly.
- **G2. Tlačítko mají všechny skupiny, které mají položky,** i když se nevejde jen jediná. *Proč:* tlačítka nemění místo podle toho, co se zrovna schovalo, a obsluha si je zapamatuje.
- **G3. Ťuknutí ukáže jen položky té skupiny,** delší seznam se posouvá prstem. Vybraná skupina má na tlačítku křížek a druhé ťuknutí vrátí společné zobrazení i uprostřed objednávky.
- **G4. Vybraná skupina vydrží do zaplacení, další objednávka začíná ve společném zobrazení.** Když obsluha objednávku jen vyprázdní, skupina zůstane vybraná.
- **G5. Ve společném zobrazení má každá skupina aspoň jednu dlaždici, pak mají přednost oblíbené** a zbylá místa se rozdělí mezi skupiny rovnoměrně.
- **G6. Na telefonu jsou tlačítka nad seznamem *Další položky*,** a to jen když se nevejde bez posouvání. První obrazovka s pěti položkami je nemá. *Proč:* ubrala by místo dlaždicím.

## M. Mimo ceník

*Ověřil Dan 27. 12. 2026. Kód: `radekMimoCenik` v `src/logika/objednavka.ts`, `otevriMimoCenik` v `src/stav/pokladna.ts`, testy `testy/mimocenik.test.ts`.*

- **M1. Dlaždice *Mimo ceník* namarkuje věc, která v sortimentu není, zadává se jen cena.** Je na sponzorský dar, spropitné apod. *Proč:* rozhodl Dan po konzultaci se zkušeným číšníkem. *Příklad:* objednávka za 140 Kč, zákazník dá 200 a řekne „to je dobrý“ → *Mimo ceník* → 60 → součet 200 Kč, vrátit 0.
- **M2. Druh (dar, spropitné, jiné) se nerozlišuje.** *Důsledek:* z exportu se nepozná, co z částky byly dary a co spropitné.
- **M3. Nechce PIN.** *Proč:* spropitné přichází ve frontě a peníze do kasy přibývají, neubývají. Za 0 Kč namarkovat nejde.
- **M4. Dlaždice je bílá a vždy poslední,** ve společném zobrazení i v každé skupině. V dlouhé skupině je až na konci posuvného seznamu, ve společném zobrazení je vidět vždy. Na telefonu je i na první obrazovce.
- **M5. V evidenci má vlastní skupinu *Mimo ceník*,** i když se na ni ťuklo ve skupině *Jídlo*. *Proč:* dar by jinak zkreslil tržbu za jídlo.
- **M6. Počítá se do tržby a při platbě hotově i do *V kase má být*.** Jde zaplatit QR a opravit v hadovi jako každá jiná položka. Do sortimentu, ceníku, importu ani mezi nejprodávanější ([N3](#n-počet-prodaných-kusů-v-administraci)) nepatří.
