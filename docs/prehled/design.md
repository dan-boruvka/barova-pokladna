# Barová pokladna: zadání podoby (designová část)

Stav k 21. 12. 2026 odpoledne. Tenhle text je samostatné zadání pro návrh vzhledu; dá se vložit celý. Funkční popis je zvlášť v [funkce.md](funkce.md). Co je tu označené **rozhodnuto**, se nemění; co je **k návrhu**, navrhni, klidně ve dvou až třech variantách.

---

## O co jde

Jednoduchá pokladna pro obsluhu za barem na školních a podobných akcích (předvánoční akce, ples). Obsluha ťuká na barevné dlaždice položek (svařák, topinka, slivovice), pokladna sečte objednávku a ukáže, kolik vrátit. Na konci akce vyexportuje statistiku do tabulky.

**Kdo ji používá:** obsluha za pultem, často dobrovolník, který aplikaci vidí poprvé. Ve frontě, ve spěchu, s penězi v ruce. Musí to pochopit bez zaškolení.

**Prostředí:** hluk, spěch, nestálé světlo, ruce od jídla a pití. Tablet leží na pultu nebo stojí ve stojanu. Zákazník stojí naproti přes pult.

## Zařízení (rozhodnuto)

- **Tablet**, iPad i Android. Telefon možná později, teď ne.
- **Na výšku i na šířku**, rozvržení se musí přizpůsobit otočení.
- Běží jako aplikace na celou obrazovku (PWA), **bez lišty prohlížeče**.
- Jen dotyk, **žádné najetí myší**: nic nesmí být schované v popisku po najetí.

## Zásady vzhledu (rozhodnuto)

1. **Operativní, názorné, rychlé.** Jedno ťuknutí = jedna položka. Žádné potvrzovací dialogy v hlavní cestě.
2. **Velká, přehledná, čitelná tlačítka.** Celá plocha mimo zrcadlový displej patří obsluze.
3. **Barva podle skupiny.** Každá skupina (jídlo, alko, nealko…) má vlastní barvu dlaždic. Barvu jde vybrat, protože část lidí je barvoslepá: barva nesmí být jediný nositel informace (název na dlaždici je vždycky).
4. **Bez ikon na dlaždicích.** Zabíraly by místo; dlaždice nese název a cenu.
5. **Krátký stisk dělá běžnou věc, dlouhý nabízí zvláštní.** Ťuknutí na dlaždici namarkuje, podržení otevře kontextovou nabídku; ťuknutí na tlačítko administrace otevře administraci, podržení nabídne výběr a vklad do kasy.
6. **Texty krátké a věcné.** Tlačítko je sloveso („Zrušit položku“, „Zaplaceno QR“).

## Obrazovky

### A. Hlavní obrazovka: markování (nejdůležitější)

Zóny obrazovky (rozhodnuto, rozmístění k návrhu):

| Zóna | Co v ní je |
|---|---|
| **Dlaždice položek** | největší plocha; barevné podle skupiny, název + cena. Položka s variantami je **dělená dlaždice se šipkou na konci** (ťuknutí = výchozí varianta, šipka = výběr). Vyprodaná položka je zašedlá |
| **Rozpracovaná objednávka a součet** | co je naťukané u aktuálního zákazníka, průběžná suma, tlačítko *Celkem* |
| **Klávesnice „zákazník dal“** | číselník na částku, kterou zákazník podal; pak velké *Vrátit: X Kč* |
| **Had** | řádek dole: poslední namarkované položky, oddělovač mezi zákazníky |
| **Zrcadlový displej** | malý pruh otočený o 180° k zákazníkovi (zapínatelný, viz B) |

**Stavy, které je potřeba ukázat:**
1. Prázdná objednávka (čeká na zákazníka).
2. Rozpracovaná objednávka (2 svařáky + topinka), průběžný součet.
3. Po *Celkem*: částka k zaplacení **zelená**, i na straně obsluhy; jasný signál „teď platit“.
4. Zadávání „zákazník dal 500“ a velké *Vrátit 340 Kč*.
5. Had po několika zákaznících.
6. Dlaždice s variantami (topinka celá / ½) a vyprodaná dlaždice (klobása).
7. Odemčeno PINem (malý administrační režim) a krátké bliknutí „Zamknuto“.

**K návrhu:**
- Jak opravit špatně ťuknutou položku *před* zaplacením (ťuknutí na ni v objednávce, nebo tlačítko „zpět“). Navrhni obě, ať se dá porovnat.
- Kde je klávesnice: stále vidět, nebo se vysune až po *Celkem*.
- Jak se dlaždice skládají při 10 a při 30 položkách, na výšku i na šířku. Jsou skupiny oddělené pásy, nebo jen barvou?
- Kde je tlačítko administrace, aby se do ní nešlo ťuknout omylem uprostřed fronty (je pod PINem, ale ani dotaz na PIN nesmí zdržet frontu).
- Šipka u dělené dlaždice musí být dost velká na ťuknutí ve spěchu.

### B. Zrcadlový displej pro zákazníka

**Rozhodnuto:** zapíná se volbou, jen na tabletu. Úzký pruh obrazovky (u okraje směrem k zákazníkovi) **otočený vzhůru nohama**, aby ho zákazník přes pult četl. Po ťuknutí na položku ukáže její cenu **šedě**; po *Celkem* celková částka **zezelená**. Ťuknutím na něj se nabídne QR platba.

**K návrhu:** výška pruhu, velikost písma, co přesně ukazuje (jen poslední položka, nebo i součet), jak vypadá, když je pokladna v klidu.

### C. Platba QR

**Rozhodnuto:** karta ne. Po ťuknutí na zákaznický displej se ukáže **QR kód s částkou** (otočený k zákazníkovi, ať si ho naskenuje). Obsluha se podívá na displej zákazníkova telefonu a **potvrdí zaplacení** tlačítkem; teprve pak je zaplaceno.

**K návrhu:** jak velký je QR a kde (zrcadlový pruh je malý: zvětší se, nebo se otočí celá obrazovka?); tlačítka obsluhy *Zaplaceno QR* a *Zpět na hotovost / zrušit*.

### D. Úprava v hadovi (oprava po zaplacení)

**Rozhodnuto:** ťuknutí na položku v hadovi nabídne dvě volby: **úprava ceny** a **zrušení**. Pokladna pak velce ukáže, **kolik zákazníkovi vrátit**. Upravená položka z hada zmizí.

*Příklad:* namarkovány 3 svařáky a slivovice, zaplaceno, zákazník chtěl jen 2 svařáky. Ťuknutí na svařák v hadovi → *Zrušit* → „Vrátit 50 Kč“.

**K návrhu:** jestli je to vyskakovací panel, nebo rozbalení přímo v hadovi; zadání nové ceny.

### E. Editor sortimentu

**Rozhodnuto:** skupiny a položky. Skupina má název a **barvu z palety** (rozlišitelné i pro barvoslepé). Položka má název, cenu, skupinu a případně **varianty** (topinka celá / poloviční, panák velký / malý). Editor je součástí administrace (J). Jde přidat, změnit, ubrat, a to **i během akce**. Nový sortiment vzniká zkopírováním loňského.

**K návrhu:** výběr barvy skupiny, pořadí dlaždic (přetažením?), rychlá úprava ceny jedné položky během akce.

### F. Akční ceny

**Rozhodnuto:** těsně před koncem akce dostanou vybrané položky akční cenu, aby se doprodalo. Nastavuje se **po položkách** v kontextové nabídce (viz I).

**K návrhu:** jak je na dlaždici **vidět akční cena** (obsluha i zákazník to musí poznat na první pohled), třeba přeškrtnutá původní cena.

### G. Ceník k tisku

**Rozhodnuto:** ze sortimentu jde vytisknout ceník. **K návrhu:** jednoduchý tiskový list A4 (na výšku), skupiny s barvou, položky a ceny, čitelný z dálky.

### H. Konec akce, export a mazání

**Rozhodnuto:** obsluha na konci udělá export statistiky do Excelu; soubor se uloží v tabletu a pošle se později, až je internet.

**Rozhodnuto:** uzavření akce je samostatný krok v administraci. Data zůstávají v tabletu. Volba *Smazat loňská data* nejdřív nabídne export (bez něj smazat nejde), pak smaže prodeje a zeptá se *Smazat i sortiment?*

**K návrhu:** obrazovka s krátkým souhrnem (tržba celkem, z toho hotovost / QR / zdarma, nejprodávanější položky, **kolik má být v kase**) a tlačítkem *Exportovat*; stav „uloženo, zatím neodesláno“; průchod mazáním (export → potvrzení → dotaz na sortiment).

### I. Kontextová nabídka na dlaždici (dlouhý stisk)

**Rozhodnuto:** podržení dlaždice otevře nabídku jen pro tuto položku:
1. **Přidat k objednávce** (první volba; když obsluha nic nevybere, po chvíli se položka přidá sama, takže omylem podržená dlaždice nic nezkazí)
2. **Akční cena** / **Zrušit akční cenu**
3. **Přidat variantu**
4. **Položka zdarma**
5. **Vyprodáno** / **Na skladě** (přepínač)

Volby 2 až 5 chtějí **PIN**. Po zadání je pokladna v **malém administračním režimu**: další položky už PIN nechtějí. Zamkne se tlačítkem *Celkem* ťuknutím na pruh s odpočtem nebo po 15 s nečinnosti; na displeji krátce **blikne „Zamknuto“**.

**K návrhu:** podoba nabídky (vyskakovací panel u dlaždice?), ukazatel odpočtu prodlevy u volby 1, zadání PINu (číselník), jak je vidět, že je pokladna odemčená, a bliknutí „Zamknuto“.

### J. Administrace

**Rozhodnuto:** celé menu pod PINem: skupiny, položky, varianty, uzavření akce, *Smazat loňská data*. Bez časového limitu, zamkne se až tlačítkem **Uložit**. Podržení tlačítka administrace nabídne **Beru z kasy** / **Přidávám do kasy** (částka, pod PINem). Při založení akce se zadá **PIN** (pokladna upozorní, ať ho obsluha předá někomu, kdo zůstane do konce) a **počáteční stav kasy**.

**K návrhu:** rozcestník administrace, nastavení PINu s upozorněním, zadání výběru / vkladu do kasy.

## Barvy a čitelnost

- Paleta pro skupiny: 6–8 barev, vzájemně rozlišitelných i při běžných typech barvosleposti, s dobrým kontrastem textu na dlaždici.
- **Zelená je vyhrazená pro „částka k zaplacení“.** Pozor, ať se nepere s barvou některé skupiny.
- Šedá = informativní cena na zrcadlovém displeji.
- Částky velké a tučné; desetinná místa se u cen v Kč nejspíš nepoužívají (celé koruny).

## Mimo rozsah (nenavrhovat)

- Platba kartou, tisk účtenky.
- Víc pokladen naráz, přihlašování obsluhy.
- Telefonní verze (později; tam by se položky řadily podle četnosti: 5 nejčastějších hned, zbytek po rozbalení).

## Ukázkový sortiment pro návrh

| Skupina | Položky (cena v Kč, orientačně) |
|---|---|
| Nealko | čaj 20, punč nealko 30, limonáda 25, voda 15 |
| Alko | svařák 50, grog 50, slivovice 40, pivo 40 |
| Jídlo | topinka 40, klobása 60, perník 20, vánočka 25 |

*Ceny jsou jen pro ukázku, skutečné dodá Dan.*
