# Barová pokladna: přehled vlastností (funkční část)

Stav k 27. 12. 2026 (doplněno o chování z návrhu vzhledu v [docs/design/](../design/README.md)). Výtah z [docs/rozpracovano.md](../rozpracovano.md), nic nového se tu nerozhoduje. První verze je postavená. Co Dan ověřil, má pravidla s důvody v [chovani.md](../chovani.md) (v tabulkách odkaz na číslo pravidla), zbytek je 🟠 ke kontrole; co u otevřených otázek zvolil agent, je v rozpracovano.md na řádku *Zvolil agent*. Vzhled a podoba obrazovek jsou zvlášť v [design.md](design.md).

**Značky ve sloupci „Stav“:** ✅ rozhodl Dan · 💡 návrh agenta (čeká na potvrzení) · 🎨 přišlo z návrhu vzhledu (čeká na potvrzení) · ❓ otevřená otázka · ⚠️ návrh si odporuje s domluveným

**Proč to celé:** obsluha nesčítá z hlavy ve frontě a méně se splete při vracení; organizátor má po akci přehled prodeje místo odhadu a ví, kolik čeho nakoupit příště.

## Rychlý přehled

| # | Oblast | Co umí | Hlavní otevřená otázka |
|---|---|---|---|
| 1 | Průběh akce | sortiment předem → prodej v tabletu → export na konci | kde se uchová loňský soubor |
| 2 | Technika | PWA, offline, iPad i Android, otočení | — |
| 3 | Sortiment | skupiny s barvou, položky s cenou a variantami, úprava za běhu, ceník, akční ceny po položkách, tlačítka skupin | hromadné akční ceny |
| 4 | Markování | dlaždice, součet, kolik vrátit | — (návrh: Zpět i ťuknutí na řádek) |
| 5 | Had | oprava a zrušení už zaplacené položky | — |
| 6 | Zrcadlový displej | cena otočená k zákazníkovi | — (podoba se doladí) |
| 7 | Platba | hotovost a QR, bez karty | — |
| 8 | Evidence a export | prodej po položkách, statistika, Excel | export i průběžně? |
| 9 | PIN a zamykání | administrace, malý administrační režim, zamyká Celkem / pruh s odpočtem / 15 s / Uložit | — |
| 10 | Kasa | počáteční stav, výběr a vklad, očekávaný stav na konci | — |
| 11 | Konec akce | uzavření v administraci, data zůstávají, mazání jen po exportu | — |
| 12 | Oblíbené položky | hvězdička, oblíbené na začátku skupiny a vždy ve společném zobrazení | — |

---

## 1. Průběh akce

| Vlastnost | Stav |
|---|---|
| Dan rozjede akci a dodá položky s cenami; sortiment se připraví předem | ✅ |
| Obsluha si pokladnu otevře v tabletu a od té chvíle sortiment upravuje sama | ✅ |
| Na konci akce obsluha udělá export (Excel), uloží se v tabletu, pošle se, až je internet | ✅ |
| Jedna pokladna = jeden tablet, víc pokladen naráz zatím ne | ✅ |
| Import: barman načte loňský sortiment ze souboru z exportu | ✅ |
| Import nahradí celý sortiment, jen před prvním prodejem; nepřenáší prodeje, PIN ani číslo účtu | 💡 |

**Souvislost:** volba v posledním řádku závisí na technice (bod 2). Stažený HTML soubor na iPadu nejspíš nepoběží, takže varianta „pošlu soubor s celou pokladnou“ téměř odpadá.

## 2. Technika

| Vlastnost | Stav |
|---|---|
| Funguje offline | ✅ |
| Tablet iPad i Android; telefon možná později | ✅ |
| Instalace na plochu jako PWA (celá obrazovka bez lišty prohlížeče) | ✅ |
| Na výšku i na šířku; po otočení, i během psaní, se obrazovka přeskládá a vejde celá ([K4, K5](../chovani.md)) | ✅ |
| Po schování klávesnice na obrazovce se stránka vrátí na místo; na iPadu se přitom zruší výběr pole ([K1 až K3](../chovani.md)) | ✅ |
| Data v prohlížeči (IndexedDB / localStorage), do souboru se jen exportuje | 💡 |
| Stránka na webu, jednou otevřená online a nainstalovaná; pak běží offline | 💡 |
| Hostování GitHub Pages (HTTPS zdarma, nová verze po každém pushi) | ✅ |
| Technologie: Preact + TypeScript, sestavení přes Vite | ✅ |
| Na iPadu se pokladna spouští až z plochy (prohlížeč má jiné úložiště); po instalaci jednou otevřít s internetem | 💡 |
| Aktualizace se nenabídne během otevřené akce | 💡 |

**Riziko:** iPad smí po delší nečinnosti smazat data webové aplikace, která není nainstalovaná na ploše. Pojistkou je průběžný export (bod 8). Ověřit na skutečném iPadu i Androidu (seznam *K ověření*).

## 3. Sortiment: skupiny, položky, ceny

| Vlastnost | Stav |
|---|---|
| Prázdný tablet začíná s výchozími položkami: Kofola 30, Rum 30, Slivovice 30, Palačinka 50 | ✅ |
| Editor skupin a položek; položka má skupinu a cenu | ✅ |
| Skupina má barvu, kterou jde vybrat (kvůli barvoslepým); ikony ne | ✅ |
| Úprava i během akce (přidat, změnit, ubrat) | ✅ |
| Tisk ceníku ze sortimentu | ✅ |
| Akční ceny těsně před koncem, aby se doprodalo | ✅ |
| Nový sortiment vzniká z loňského (stejné názvy, ať jdou roky porovnat) | ✅ |
| Dlouhý stisk dlaždice → kontextová nabídka: Přidat k objednávce, Akční cena, Zrušit akční cenu, Přidat variantu, Položka zdarma, Vyprodáno | ✅ |
| Akční cena se nastavuje po položkách | ✅ |
| Varianty (topinka celá / poloviční, panák velký / malý): dělená dlaždice, ťuknutí = výchozí varianta, šipka = výběr | ✅ |
| Varianty ve statistice zvlášť | ✅ |
| Mezisoučet za položku v souhrnu (topinek celkem) | 💡 |
| Položka zdarma: eviduje se jako prodej za 0 Kč s příznakem, ve statistice zvlášť ([Z1](../chovani.md)) | ✅ |
| Vyprodáno: dlaždice má šedý pruh a nejde namarkovat ([V2](../chovani.md)) | ✅ |
| Má varianta vlastní akční cenu? Hromadné akční ceny naráz ještě potřeba? | ❓ |
| Vyprodáno / Na skladě je přepínač; do exportu se nezapisuje ([V1, V3](../chovani.md)) | ✅ |
| Vyprodanou dlaždici jde ťuknout, ale jen blikne „Vyprodáno“ a nic se nenamarkuje; šipka variant zmizí a nejde vydat ani zdarma ([V2](../chovani.md)) | ✅ |
| Akční cena platí jen pro výchozí variantu, ostatní varianty mají svou cenu | 🎨 (řeší ❓ výš) |
| Co se na displej nevejde, je dostupné přes tenká tlačítka skupin nad dlaždicemi; vybraná skupina se posouvá a zůstane do zaplacení ([G1 až G6](../chovani.md)) | ✅ |
| V administraci: pořadí položek šipkami nahoru / dolů, mazání položky s *Vrátit zpět*, přepínač *Vyprodáno / Na skladě* i tady | 🎨 |
| Vrátit se po akci na původní ceny | ❓ |

## 4. Markování: dlaždice, součet, kolik vrátit

| Vlastnost | Stav |
|---|---|
| Velmi operativní, názorné a rychlé | ✅ |
| Položky jako barevné dlaždice podle skupiny, obsluha jen ťuká, položky se sčítají | ✅ |
| Na klávesnici se naťuká, kolik zákazník dal, a ukáže se, kolik vrátit | ✅ |
| Zbytek obrazovky (mimo zrcadlový displej) patří velkým čitelným tlačítkům obsluhy | ✅ |
| Tisk účtenky zatím ne | ✅ |
| Telefon: na vyžádání položky podle četnosti (5 nejčastějších, zbytek rozbalit) | ✅ (až s telefonem), upřesněno v bodu 12 |
| Oprava před zaplacením: **obojí**, ťuknutí na řádek objednávky ubere 1 kus, *Zpět* ubere naposledy přidaný | 🎨 (řeší dřívější ❓) |
| Nápověda: otazník na hlavní obrazovce → dotaz (sám zmizí po 5 s, *Ne*) → část *U pultu*; v administraci část *Příprava akce* | ✅ |
| Připojená klávesnice: PIN a částky jdou psát, *Enter* potvrdí, *Esc* zavře kartu; platbu potvrdí jen u hotovosti | ✅ |
| Rychlé ťukání: každý prst se počítá zvlášť, i když se dotyky překryjí nebo prst ujede; animace nezdržují ([T1 až T3](../chovani.md)) | ✅ |
| Dlaždice *Mimo ceník*: naťuká se jen cena (dar, spropitné); bez PINu, v evidenci vlastní skupina ([M1 až M6](../chovani.md)) | ✅ |
| Dlaždice ukazuje počet kusů v rozpracované objednávce (*2×*) | 🎨 |
| Placení: rychlá tlačítka 100 / 200 / 500 / 1000 / 2000 a *Přesně*; při nedoplatku *Chybí* a *Zaplaceno* nejde | 🎨 |
| Po zaplacení zůstane na obrazovce *Poslední zákazník: vrátit X Kč* | 🎨 |

## 5. Had posledních položek: oprava po zaplacení

| Vlastnost | Stav |
|---|---|
| Řádek dole s posledními položkami a oddělovačem mezi zákazníky | ✅ |
| Ťuknutí na položku nabídne *úprava ceny* nebo *zrušení*; upravená položka z hada zmizí ([H2, H3](../chovani.md)) | ✅ |
| Ťuknutí na cenu objednávky v hadovi nabídne *Zrušit celou objednávku* ([H4, H5](../chovani.md)) | ✅ |
| Pokladna ukáže, kolik zákazníkovi vrátit | ✅ |
| Oprava se promítne do evidence, ať přehled sedí s kasou | ✅ |
| Po zvýšení ceny ukáže *Doplatit* místo *Vrátit* | 🎨 |
| Vratka u QR objednávky se vyplatí z kasy (zapíše se jako oprava QR platby, [H6](../chovani.md)) | ✅ |
| *Upravit cenu*: prodej zůstane, změní se mu cena a dostane příznak *upraveno* (návrh ho chybně odebíral) | ✅ |
| Had drží posledních 20 zákazníků, starší objednávka se opravit nedá ([H7](../chovani.md)) | ✅ |
| Po uzavření akce oprava nejde ([H8](../chovani.md)) | ✅ |

**Scénář:** obsluha namarkuje 3 svařáky a 1 slivovici, zákazník zaplatí, pak se ukáže, že chtěl jen 2 svařáky. Obsluha ťukne v hadovi na jeden svařák → *zrušení* → pokladna ukáže, kolik vrátit, a prodej toho svařáku zmizí ze statistiky.

## 6. Zrcadlový displej pro zákazníka

| Vlastnost | Stav |
|---|---|
| Zapíná se volbou, jen na tabletu | ✅ |
| Malý pruh obrazovky otočený o 180° k zákazníkovi přes pult | ✅ |
| Po ťuknutí na položku ukáže její cenu (šedě) | ✅ |
| Po *Celkem* celková částka zezelená, i pro obsluhu | ✅ |
| Ťuknutím na něj se nabídne QR platba (bod 7) | ✅ |
| V klidu ukazuje „Dobrý den“, při markování poslední položku a součet | 🎨 |
| Zapíná se v administraci; na telefonu a nízkém displeji se neukáže | 🎨 |
| Přesná podoba | ❓ doladí se |

## 7. Platba: hotovost a QR

| Vlastnost | Stav |
|---|---|
| Karta ne | ✅ |
| QR: ťuknutí na zákaznický displej ukáže QR kód s částkou | ✅ |
| Zaplacení QR potvrdí obsluha (podívá se na telefon zákazníka); teprve pak se prodej zapíše ([Q3](../chovani.md)) | ✅ |
| Hotovost a QR se ve statistice evidují zvlášť | ✅ |
| Česká QR platba (SPD) se vygeneruje i bez internetu; číslo účtu v administraci ([Q6, Q7](../chovani.md)) | ✅ |
| QR jde vyvolat i tlačítkem *Platba QR* na obrazovce placení ([Q2](../chovani.md)) | ✅ |
| V administraci číslo účtu nebo IBAN (s kontrolou), příjemce, variabilní symbol, zpráva a zkušební QR kód na 1 Kč; bez platného účtu se QR nikde nenabízí ([Q5, Q6](../chovani.md)) | ✅ |
| Zákazník QR nedokončí: tlačítko *Hotovost* vrátí na placení hotově ([Q4](../chovani.md)) | ✅ |

## 8. Evidence, statistika, export

| Vlastnost | Stav |
|---|---|
| Evidence po položkách: záznam = položka + cena, za kterou se prodala + způsob platby | ✅ |
| Statistika podle skupin i položek | ✅ |
| Export do Excelu, srozumitelný člověku i AI, ať jde porovnat s dalším rokem | ✅ |
| List *Prodeje*: řádek = jeden prodej (čas, skupina, položka, cena, platba, zrušeno/upraveno), bez sloučených buněk | 💡 |
| List *Souhrn*: podle skupin a položek (kusy, tržba, z toho hotovost / QR, z toho za akční cenu) | 💡 |
| **Počet prodaných kusů v administraci:** u každé položky *Prodáno N×*, varianty dohromady, bez zrušených kusů ([N1, N2](../chovani.md)) | ✅ |
| Souhrn v administraci: tržba, z toho hotově / QR, vydáno zdarma (ks), výběry a vklady, *V kase má být*, 3 nejprodávanější ([N3](../chovani.md)) | ✅ |
| Export i průběžně jako pojistka proti ztrátě dat, nebo jen na konci | ❓ |

**Souvislost:** evidence po položkách s cenou v okamžiku prodeje je to, co umožní akční ceny (bod 3) i opravy v hadovi (bod 5), aniž by se rozbila statistika.

## 9. PIN a zamykání

| Vlastnost | Stav |
|---|---|
| PIN se nastaví před prvním prodejem, do uzavření akce nejde změnit | ✅ |
| Při nastavení pokladna upozorní: předat PIN někomu, kdo zůstane do konce; nouzová cesta není | ✅ |
| Pod PINem: administrace, volby kontextové nabídky (kromě Přidat k objednávce), výběr / vklad do kasy | ✅ |
| Bez PINu: markování, oprava v hadovi | ✅ |
| Export jen v administraci, tedy pod PINem | ✅ |
| **Malý administrační režim:** PIN jednou, další položky ho nechtějí; zamyká **Celkem** nebo **15 s nečinnosti** (blikne „Zamknuto“), změny zůstávají ([Z2 až Z4](../chovani.md)) | ✅ |
| Celkem bez placené položky (prázdná nebo jen zdarma) → blikne „Zamknuto“ | ✅ |
| **Administrace:** bez časového limitu, zamkne se až **Uložit** ([Z6](../chovani.md)) | ✅ |
| Pruh *Odemčeno, zamkne se za X s*; ťuknutí na něj zamkne hned | ✅ |
| Odpočet 15 s se obnoví po každé akci, i po namarkování; během otevřené karty stojí | 🎨 |
| Kontextová nabídka nemá časovač, zavře ji jen volba nebo křížek | ✅ |
| Administrace (i výběr / vklad do kasy) jde otevřít jen při prázdné objednávce | 🎨 |
| PIN je v administraci po prvním prodeji jen ke čtení (návrh ho nechával přepsat) | ✅ |
| Ručně se zamyká *Celkem* u prázdné objednávky nebo ťuknutím na pruh s odpočtem (blikne „Zamknuto“) | ✅ |
| Objednávka jen ze zdarma položek (0 Kč): *Celkem* ji rovnou uzavře a blikne „Zamknuto“, bez obrazovky placení ([Z5](../chovani.md)) | ✅ |

## 10. Kasa

| Vlastnost | Stav |
|---|---|
| Pokladna zná počáteční stav kasy | ✅ |
| Na konci ukáže, kolik má v kase být (počátek + hotovost + vklady − výběry − vratky z QR plateb, [C1](../chovani.md)) | ✅ |
| Dlouhý stisk tlačítka administrace → *Beru z kasy* / *Přidávám do kasy*, pod PINem ([C3](../chovani.md)) | ✅ |
| Počáteční stav kasy se zadává v administraci (jde přepsat kdykoli, [C2](../chovani.md)) | ✅ |

## 11. Konec akce a mazání

| Vlastnost | Stav |
|---|---|
| Uzavření akce je samostatný krok v administraci (pod PINem); export ho neprovede | ✅ |
| Data uzavřené akce v tabletu zůstávají | ✅ |
| *Smazat loňská data* smaže prodeje; pak dotaz *Smazat i sortiment?* (ano → zůstanou jen skupiny) | ✅ |
| **Bez exportu smazat nejde**, pokladna export vždy nabídne ([U4](../chovani.md)) | ✅ (blokující kontrola) |
| Po uzavření je pokladna plně funkční, ale prodeje se do akce nepočítají (jen „chytrá kalkulačka“, [U2](../chovani.md)) | ✅ |
| Na obrazovce je indikátor, že akce je uzavřená a nic se nezapisuje | ✅ |
| Ťuknutí na indikátor → PIN → *Připsat k uzavřené akci* (místo *Znovu otevřít akci* z návrhu) | ✅ |
| *Připsat* akci znovu otevře; pokladna ohlásí „akce je znovu otevřená“ a další prodeje se zapisují do nového uzavření ([U3](../chovani.md)) | ✅ |
| Dřívější export se označí jako zastaralý; mazání hlídá export po poslední změně evidence ([U4](../chovani.md)) | ✅ |
| Název akce se zadává v administraci | 🎨 |
| Další akce: *Začít novou akci* u uzavřené akce; sortiment zůstane, název, PIN a stav kasy se zadají znovu ([U6](../chovani.md)) | ✅ |

---

## 12. Oblíbené položky (hvězdička)

| Vlastnost | Stav |
|---|---|
| Položku jde označit jako oblíbenou: hvězdička v administraci, nebo *Oblíbená / Zrušit oblíbenou* v kontextové nabídce (PIN) | 🎨 Dan chce zapsat |
| Oblíbené stojí na začátku své skupiny a zůstanou ve společném zobrazení | 🎨 |
| Změna během rozpracované objednávky se projeví až po zaplacení („Přeskládá se po zaplacení“) | 🎨 |
| Administrace ukáže, kolik oblíbených se vejde, a při přebytku varuje | 🎨 |
| Telefon: 5 míst, napřed oblíbené, zbytek podle četnosti; pak *Další položky* | ✅ |
| Pořadí podle četnosti se přepočítá jen po zaplacení | 💡 |

## Co čeká na Dana (otevřené otázky)

1. Kde se uchová loňský soubor pro import (bod 1).
2. Vlastní akční cena varianty; hromadné akční ceny; návrat na původní ceny (bod 3).
3. Průběžný export (bod 8).
