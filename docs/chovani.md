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
