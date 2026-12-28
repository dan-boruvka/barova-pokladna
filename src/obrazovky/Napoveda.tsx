import type { ComponentChildren } from 'preact';
import { NECINNOST_MS, type CastNapovedy, type Pokladna } from '../stav/pokladna';

/** Jeden blok nápovědy: nadpis a pár krátkých vět. */
function Blok({ nadpis, children }: { nadpis: string; children: ComponentChildren }) {
  return (
    <section class="napoveda-blok">
      <h2>{nadpis}</h2>
      {children}
    </section>
  );
}

const sekund = NECINNOST_MS / 1000;

/** Pro obsluhu během fronty: co nejkratší, na tabletu bez posouvání. */
function UPultu() {
  return (
    <div class="napoveda-mrizka">
      <Blok nadpis="Prodej">
        <p>Ťukej na dlaždice, každé ťuknutí je jeden kus. Šipka na dlaždici nabídne variantu.</p>
        <p>Když se všechno nevejde, tlačítko skupiny nahoře ukáže jen ji. Druhé ťuknutí vrátí vše.</p>
        <p><b>Mimo ceník</b> je na dar nebo spropitné, zadáš jen cenu.</p>
        <p><b>Celkem</b> ukáže, kolik zaplatit.</p>
      </Blok>
      <Blok nadpis="Hotově">
        <p>Naťukej, kolik zákazník dal, nebo ťukni na bankovku. Pokladna ukáže, kolik vrátit.</p>
        <p>Pak <b>Zaplaceno</b>.</p>
      </Blok>
      <Blok nadpis="QR kódem">
        <p><b>Platba QR</b> nebo ťuknutí na pruh pro zákazníka ukáže kód.</p>
        <p><b>Zaplaceno QR</b> dej, až uvidíš platbu v telefonu zákazníka. Rozmyslí-li si to, <b>Hotovost</b>.</p>
      </Blok>
      <Blok nadpis="Oprava před zaplacením">
        <p>Ťuknutí na řádek objednávky ubere jeden kus, <b>Zpět</b> ubere poslední přidaný.</p>
        <p>Při placení se k objednávce vrátíš tlačítkem <b>Upravit</b>.</p>
      </Blok>
      <Blok nadpis="Oprava po zaplacení">
        <p>Dole v řádku zaplacených ťukni na položku: zrušit, nebo upravit cenu. Ťuknutí na cenu zruší celou objednávku.</p>
        <p>Pokladna řekne, kolik vrátit. Vrací se vždy z kasy, i když se platilo QR.</p>
      </Blok>
      <Blok nadpis="Podržení a PIN">
        <p>Podržená dlaždice nabídne na PIN akční cenu, variantu, oblíbenou, zdarma a vyprodáno. Nabídku zavře křížek.</p>
        <p>
          Po PINu je <b>Odemčeno</b>. Zamkne se po {sekund}&nbsp;s nečinnosti, tlačítkem Celkem nebo ťuknutím na pruh.
        </p>
      </Blok>
      <Blok nadpis="Kasa a administrace">
        <p><b>Administrace</b> (PIN) je vidět jen při prázdné objednávce. Podržením se dá vzít z kasy nebo do ní přidat.</p>
      </Blok>
      <Blok nadpis="Pruhy nahoře">
        <p><b>Akce je uzavřená:</b> pokladna počítá, ale nic nezapisuje. Ťuknutí a PIN akci otevře.</p>
        <p><b>Prodeje se neukládají:</b> neodcházej, ťukni na pruh a zavolej toho, kdo akci chystá.</p>
      </Blok>
    </div>
  );
}

/** Pro toho, kdo akci chystá: čte se v klidu předem, smí být delší. */
function PripravaAkce() {
  return (
    <div class="napoveda-sloupec">
      <Blok nadpis="1. Instalace">
        <p>Otevři adresu pokladny v prohlížeči a přidej ji na plochu podle návodu. Spouštěj ji jen z plochy.</p>
        <p>Napoprvé ji otevři s internetem a počkej na <b>Připraveno, funguje bez internetu</b>. Pak internet nepotřebuje.</p>
        <p>Na iPadu nepřejde do aplikace na ploše nic z toho, co se naťukalo v Safari.</p>
      </Blok>
      <Blok nadpis="2. PIN a akce">
        <p>V části <b>Akce</b> nastav název, PIN ze 4 číslic a počáteční stav kasy. Bez PINu se neprodává.</p>
        <p>Po prvním prodeji jde PIN změnit až po uzavření akce. Předej ho někomu, kdo zůstane do konce. Zapomenutý PIN obnovit nejde.</p>
        <p>Na iPadu pole po schování klávesnice ztratí zvýraznění, napsaný text zůstane. Zbude-li na okraji tmavý pruh, otoč tablet a zase zpátky.</p>
      </Blok>
      <Blok nadpis="3. Sortiment">
        <p>Skupiny mají vlastní barvu, položky cenu. Varianty mají vlastní cenu, třeba topinka celá a poloviční.</p>
        <p>Položky s hvězdičkou jsou na začátku skupiny a zůstanou vidět, i když se sortiment nevejde celý. Pořadí se mění šipkami.</p>
        <p><b>Načíst sortiment ze souboru</b> převezme sortiment z loňského exportu. Jde jen před prvním prodejem a nahradí celý sortiment. Prodeje, PIN ani účet nepřenese.</p>
        <p><b>Vytisknout ceník</b> připraví ceník na papír. Sortiment jde měnit i během akce, už prodané kusy se nezmění.</p>
      </Blok>
      <Blok nadpis="4. Platba QR">
        <p>Vyplň číslo účtu. Když je v pořádku, objeví se zeleně <b>Účet je v pořádku</b> a zkušební kód na 1 Kč.</p>
        <p>Kód naskenuj v bankovní aplikaci a zkontroluj účet. Bez platného účtu se platba QR nenabízí.</p>
      </Blok>
      <Blok nadpis="5. Během akce">
        <p>Nahoře je tržba, <b>V kase má být</b> a nejprodávanější položky. Tady se taky zapisuje, co se z kasy bere nebo do ní dává.</p>
        <p><b>Uložit</b> administraci zavře a zamkne.</p>
      </Blok>
      <Blok nadpis="6. Export">
        <p><b>Exportovat do Excelu</b> jde kdykoli. Pak najdi soubor ve Stažených a potvrď <b>Ano, mám ho</b>, jinak se export nepočítá.</p>
        <p>Po dalším prodeji je export zastaralý. Ztracený tablet znamená ztracené prodeje, jedinou kopií je export.</p>
      </Blok>
      <Blok nadpis="7. Konec akce">
        <p><b>Uzavřít akci</b>: pokladna dál počítá, ale prodeje nezapisuje. Pozdní prodej připíšeš přes pruh <b>Akce je uzavřená</b> a PIN.</p>
        <p><b>Začít novou akci</b> přesune dosavadní do <b>Loňských dat</b>. Sortiment zůstane, akční ceny a vyprodáno se zruší.</p>
        <p>Loňská data jde smazat, jen když mají aktuální export.</p>
      </Blok>
      <Blok nadpis="8. Nová verze">
        <p>Když je na webu novější verze, u <b>Verze pokladny</b> se objeví <b>Aktualizovat</b>. Během otevřené akce se nenabízí, ať se při prodeji nic nemění.</p>
      </Blok>
    </div>
  );
}

const NAZVY: Record<CastNapovedy, string> = { pult: 'U pultu', priprava: 'Příprava akce' };

export function Napoveda({ p, W }: { p: Pokladna; W: number }) {
  const { cast } = p.obraz.napoveda;
  const telefon = W < 600;
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: `10px ${telefon ? 12 : 24}px`, background: 'var(--tma)', color: '#fff' }}>
        <h1 style={{ fontSize: 30, marginRight: 'auto' }}>Nápověda</h1>
        <div style={{ display: 'flex', gap: 8, order: telefon ? 3 : 0, flexBasis: telefon ? '100%' : 'auto' }}>
          {(Object.keys(NAZVY) as CastNapovedy[]).map((c) => (
            <button key={c} class="tl" aria-pressed={c === cast} onClick={() => p.ukazNapovedu(c)} style={{ flex: telefon ? 1 : 'none', backgroundColor: c === cast ? '#fff' : '#3D4854', color: c === cast ? 'var(--tma)' : '#fff' }}>
              {NAZVY[c]}
            </button>
          ))}
        </div>
        <button class="tl bily" onClick={() => p.zavriNapovedu()} style={{ padding: '0 32px', fontSize: 26 }}>
          Zavřít
        </button>
      </div>
      <div class="napoveda" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: telefon ? 12 : 20 }}>
        {cast === 'pult' ? <UPultu /> : <PripravaAkce />}
      </div>
    </div>
  );
}
