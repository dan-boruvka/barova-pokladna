# Pojmy

Slovník projektu: co které slovo znamená a jak se bude jmenovat v kódu. Význam určuje Dan; pojem bez potvrzení je *(návrh)*. Názvy v kódu doplní stavba.

| Pojem | Co znamená | V kódu |
|---|---|---|
| **akce** *(návrh)* | Jedna akce s barem (např. předvánoční akce). Má vlastní sortiment a vlastní prodeje. | — |
| **sortiment** *(potvrdil Dan)* | Skupiny a položky s cenami pro jednu akci. Slovo *nabídka* pro to nepoužívat (zůstává jen *kontextová nabídka* na dlaždici). Nový vzniká z loňského. Dá se upravit i během akce. | — |
| **skupina** *(potvrdil Dan)* | Druh položek s vlastní barvou dlaždic, např. *jídlo*, *alko*, *nealko*. Barva jde vybrat (kvůli barvoslepým). Synonymum *oddíl* nepoužívat. | — |
| **položka** *(návrh)* | Jedna věc v sortimentu (svařák, topinka) s cenou a skupinou. Na obrazovce dlaždice. | — |
| **prodej** *(návrh)* | Záznam o jedné prodané položce: položka + cena, za kterou se prodala + způsob platby (hotovost / QR). Z prodejů se počítá statistika. Evidence je po položkách, ne po nákupech. | — |
| **objednávka** *(návrh)* | Co si objedná jeden zákazník najednou (např. 2 svařáky a topinka); po zaplacení se rozpadne na prodeje. | — |
| **had** *(návrh)* | Řádek dole na obrazovce s posledními namarkovanými položkami a oddělovačem mezi zákazníky. Ťuknutím na položku se dá upravit cena nebo zrušit. | — |
| **zrcadlový displej** *(návrh)* | Malý pruh obrazovky otočený o 180° k zákazníkovi, ukazuje cenu. Zapíná se volbou, jen na tabletu. | — |
| **varianta** *(návrh)* | Odrůda položky s vlastní cenou, např. topinka celá / poloviční. Přidává se dlouhým stiskem dlaždice. | — |
| **administrace** *(potvrdil Dan)* | Dříve *Editace akce*. Menu chráněné PINem: přidávání a úprava položek, uzavření akce. Zamkne se až potvrzením *Uložit* (bez časového limitu). Dan jí říká i „velká administrace“ / „plný admin režim“; v textu a kódu jen *administrace*. | — |
| **PIN** *(návrh)* | Kód akce, nastaví se před prvním prodejem, do uzavření akce nejde změnit. Chrání administraci, kontextovou nabídku (kromě Přidat k objednávce) a výběr / vklad do kasy. Po zadání platí do nejbližšího Celkem nebo 15 s nečinnosti; v administraci do Uložit. | — |
| **malý administrační režim** *(návrh)* | Odemčení PINem pro volby kontextové nabídky. Končí tlačítkem Celkem, ťuknutím na pruh s odpočtem nebo po 15 s nečinnosti („Zamknuto“). Liší se od *administrace* (celé menu). | — |
| **kontextová nabídka** *(návrh)* | Volby po dlouhém stisku dlaždice: Přidat k objednávce, Akční cena, Zrušit akční cenu, Přidat variantu, Oblíbená / Zrušit oblíbenou, Položka zdarma, Vyprodáno / Na skladě (přepínač). Sama se nezavře, jen volbou nebo křížkem. | — |
| **oblíbená položka** *(návrh)* | Položka označená hvězdičkou: stojí na začátku skupiny a zůstane ve společném zobrazení, i když se sortiment nevejde celý. Nastaví se v administraci nebo v kontextové nabídce (PIN). | — |
| **tlačítka skupin** *(návrh)* | Tenká tlačítka nad dlaždicemi v barvách skupin; jsou vidět, jen když se sortiment nevejde celý. Ťuknutí ukáže jen tu skupinu (*vybraná skupina*). | `TlacitkaSkupin`, `vybranaSkupina` |
| **společné zobrazení** *(návrh)* | Dlaždice ze všech skupin pohromadě; Dan říká i „mix“. S tímhle začíná každá objednávka. | `vybranaSkupina: null` |
| **akční cena** *(návrh)* | Snížená cena vyhlášená těsně před koncem akce, aby se doprodalo. | — |
| **mimo ceník** *(význam určil Dan)* | Položka, která není v sortimentu, zadává se jen cena (sponzorský dar, spropitné apod.). V evidenci má vlastní skupinu. | `MIMO_CENIK`, `otevriMimoCenik` |
| **obsluha** *(návrh)* | Kdo stojí za pultem a ťuká objednávky. | — |
| **export** *(návrh)* | Tabulka Excel se statistikou na konci akce, uložená v tabletu, poslat se dá později. | — |
| **import** *(návrh)* | Načtení loňského sortimentu ze souboru z exportu, v administraci. Prodeje, PIN ani číslo účtu nepřenáší. | — |
