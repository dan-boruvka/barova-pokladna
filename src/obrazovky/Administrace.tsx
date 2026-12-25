import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { exportJeAktualni, pinJdeZmenit } from '../logika/akce';
import { PALETA } from '../logika/barvy';
import { kc } from '../logika/format';
import { nakresliQr, naIban, textPlatby } from '../logika/qr';
import * as S from '../logika/sortiment';
import type { Akce, Polozka, Skupina, Sortiment } from '../logika/typy';
import { aktualizuj, jeNovaVerze } from '../stav/offline';
import type { Pokladna } from '../stav/pokladna';
import { predejSoubor } from '../stav/soubor';
import { Ikona } from './Ikony';
import { mistNaDlazdice } from './Kasa';
import { jeApple, mereni, zmerOkno } from './posun';

const cislice = (v: string, delka: number): string => v.replace(/\D/g, '').slice(0, delka);

/** Vstup jen na celá čísla. Prázdné pole je `null`. */
function Cislo({ hodnota, zmena, ...jine }: { hodnota: number | null; zmena: (n: number | null) => void; class?: string; 'aria-label'?: string }) {
  return (
    <input
      {...jine}
      inputMode="numeric"
      value={hodnota === null ? '' : String(hodnota)}
      onInput={(e) => {
        const t = cislice(e.currentTarget.value, 6);
        e.currentTarget.value = t;
        zmena(t === '' ? null : Number(t));
      }}
    />
  );
}

function Souhrn({ p }: { p: Pokladna }) {
  const [castka, setCastka] = useState<number | null>(null);
  const x = p.prehled;
  const nazvy = new Map(p.prodejeAkce.map((y) => [y.polozka, y.nazev]));
  const nej = [...x.kusy.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, n]) => `${p.polozka(id)?.nazev ?? nazvy.get(id)} ${n}×`);
  const zapis = (druh: 'vyber' | 'vklad') => () => {
    if (!castka) return;
    p.pohyb(druh, castka);
    setCastka(null);
  };
  const radek = (nazev: string, hodnota: string) => (
    <tr>
      <th scope="row">{nazev}</th>
      <td>{hodnota}</td>
    </tr>
  );
  return (
    <div class="vedle" style={{ padding: '32px 0', gap: 32 }}>
      <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <h2 style={{ fontSize: 26 }}>V kase má být</h2>
          <div style={{ fontSize: 80, fontWeight: 700, lineHeight: 1.05 }}>{kc(x.vKase)}</div>
        </div>
        <label class="pole">
          Částka
          <Cislo hodnota={castka} zmena={setCastka} />
        </label>
        <div style={{ display: 'flex', gap: 10 }}>
          <button class="tl" style={{ flex: 1, padding: '0 8px' }} onClick={zapis('vyber')}>Beru z kasy</button>
          <button class="tl" style={{ flex: 1, padding: '0 8px' }} onClick={zapis('vklad')}>Přidávám do kasy</button>
        </div>
      </div>
      <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <table>
          <tbody>
            {radek('Tržba celkem', kc(x.trzba))}
            {radek('Z toho hotově', kc(x.hotove))}
            {radek('Z toho QR', kc(x.qr))}
            {radek('Vydáno zdarma', x.zdarma + ' ks')}
            {radek('Počáteční stav kasy', kc(p.stav.akce.pocatecniStav))}
            {radek('Výběry a vklady', kc(x.pohyby))}
          </tbody>
        </table>
        <div style={{ fontSize: 22 }}>
          <b>Nejprodávanější: </b>
          {nej.join(', ') || 'zatím nic'}
        </div>
      </div>
    </div>
  );
}

function RadekPolozky({ p, x, telefon, uzky, smaz }: { p: Pokladna; x: Polozka; telefon: boolean; uzky: boolean; smaz: () => void }) {
  const s = p.stav.sortiment;
  const zmen = (z: Partial<Polozka>) => p.zmenSortiment(S.zmenPolozku(s, x.id, z));
  const ctverec = { width: 52, height: 52 };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '10px 0', borderBottom: '1px solid #C5CDD5' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 8 }}>
        <button class="ikona" aria-pressed={x.oblibena} aria-label={(x.oblibena ? 'Zrušit oblíbenou: ' : 'Oblíbená: ') + x.nazev} onClick={() => zmen({ oblibena: !x.oblibena })} style={{ ...ctverec, backgroundColor: x.oblibena ? '#16202B' : undefined, color: x.oblibena ? '#F2B33D' : 'var(--seda)' }}>
          <Ikona jaka="hvezda" velikost={30} tloustka={2} vypln={x.oblibena ? '#F2B33D' : 'none'} />
        </button>
        <button class="ikona" disabled={!S.soused(s, x.id, -1)} aria-label="Posunout výš" onClick={() => p.zmenSortiment(S.posun(s, x.id, -1))} style={{ ...ctverec, width: 44 }}>
          <Ikona jaka="nahoru" velikost={24} />
        </button>
        <button class="ikona" disabled={!S.soused(s, x.id, 1)} aria-label="Posunout níž" onClick={() => p.zmenSortiment(S.posun(s, x.id, 1))} style={{ ...ctverec, width: 44 }}>
          <Ikona jaka="dolu" velikost={24} />
        </button>
        <label class="pole male" style={{ flex: `1 1 ${telefon ? 180 : uzky ? 320 : 80}px` }}>
          Prodáno {p.prehled.kusy.get(x.id) ?? 0}×
          <input value={x.nazev} placeholder="Název položky" aria-label="Název položky" maxLength={40} onInput={(e) => zmen({ nazev: e.currentTarget.value })} style={{ fontWeight: 600 }} />
        </label>
        <label class="pole male" style={{ flex: '0 0 80px' }}>
          Cena Kč
          <Cislo class="cislo" hodnota={x.cena || null} zmena={(n) => zmen(S.zmenCenu(x, n ?? 0))} />
        </label>
        <label class="pole male" style={{ flex: '0 0 80px' }}>
          Akční Kč
          <Cislo class="cislo" hodnota={x.akcniCena ?? null} zmena={(n) => zmen({ akcniCena: n ?? undefined })} />
        </label>
        <button class="tl" onClick={() => zmen({ vyprodano: !x.vyprodano })} style={{ flex: '0 0 116px', minHeight: 52, padding: '0 4px', fontSize: 20, ...(x.vyprodano ? { backgroundColor: '#16202B', color: '#fff' } : {}) }}>
          {x.vyprodano ? 'Vyprodáno' : 'Na skladě'}
        </button>
        <button class="tl" onClick={() => zmen(S.pridejVariantu(x, '', x.cena))} style={{ minHeight: 52, padding: '0 14px', fontSize: 20 }}>
          Varianta +
        </button>
        <button class="ikona plochy" aria-label={'Smazat ' + x.nazev} onClick={smaz} style={{ ...ctverec, color: 'var(--cervena)' }}>
          <Ikona jaka="kos" velikost={26} tloustka={2.4} />
        </button>
      </div>
      {x.varianty.map((v, i) => (
        <div key={v.id} style={{ display: 'flex', alignItems: 'center', gap: 8, paddingLeft: telefon ? 0 : 164 }}>
          <input class="maly" value={v.nazev} placeholder="Název varianty" aria-label="Název varianty" maxLength={30} onInput={(e) => zmen(S.zmenVariantu(x, v.id, { nazev: e.currentTarget.value }))} style={{ flex: '0 1 220px', minWidth: 0 }} />
          <div style={{ flex: '0 0 88px' }}>
            <Cislo class="maly cislo" aria-label="Cena varianty v Kč" hodnota={v.cena || null} zmena={(n) => zmen(S.zmenVariantu(x, v.id, { cena: n ?? 0 }))} />
          </div>
          <button class="tl bily plochy" onClick={() => zmen(S.smazVariantu(x, v.id))} style={{ minHeight: 48, padding: '0 12px', color: 'var(--cervena)', fontSize: 20 }}>
            Smazat
          </button>
          {i === 0 && <span style={{ fontSize: 18, color: 'var(--seda)' }}>výchozí</span>}
        </div>
      ))}
    </div>
  );
}

function OddilSkupiny({ p, g, telefon, uzky, smazPolozku }: { p: Pokladna; g: Skupina; telefon: boolean; uzky: boolean; smazPolozku: (x: Polozka) => void }) {
  const [barvy, setBarvy] = useState(false);
  const s = p.stav.sortiment;
  const { podklad, text } = PALETA[g.barva];
  const polozky = S.serazene({ skupiny: [g], polozky: s.polozky }, S.idOblibenych(s));
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 12, background: podklad, color: text }}>
        <input aria-label="Název skupiny" placeholder="Název skupiny" value={g.nazev} maxLength={30} onInput={(e) => p.zmenSortiment(S.zmenSkupinu(s, g.id, { nazev: e.currentTarget.value }))} style={{ flex: '1 1 120px', width: 0, fontSize: 26, fontWeight: 700, minHeight: 52, padding: '0 8px', border: 0, background: g.nazev ? 'transparent' : '#fff', color: g.nazev ? text : undefined }} />
        <button class="tl bily" onClick={() => setBarvy(!barvy)} style={{ minHeight: 52, fontSize: 20 }}>Barva</button>
        {polozky.length === 0 && s.skupiny.length > 1 && (
          <button class="tl bily" onClick={() => p.zmenSortiment({ ...s, skupiny: s.skupiny.filter((y) => y.id !== g.id) })} style={{ minHeight: 52, fontSize: 20 }}>
            Smazat skupinu
          </button>
        )}
      </div>
      {barvy && (
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${telefon ? 4 : 8}, minmax(0, 1fr))`, gap: 8, padding: '12px 0' }}>
          {PALETA.map((b, i) => (
            <button
              key={b.nazev}
              class="tl"
              aria-pressed={i === g.barva}
              onClick={() => {
                p.zmenSortiment(S.zmenSkupinu(s, g.id, { barva: i }));
                setBarvy(false);
              }}
              style={{ minHeight: 64, padding: 4, fontSize: 18, backgroundColor: b.podklad, color: b.text, ...(i === g.barva ? { boxShadow: 'inset 0 0 0 3px #fff, 0 0 0 4px #16202B' } : {}) }}
            >
              {b.nazev}
            </button>
          ))}
        </div>
      )}
      {polozky.map((x) => (
        <RadekPolozky key={x.id} p={p} x={x} telefon={telefon} uzky={uzky} smaz={() => smazPolozku(x)} />
      ))}
      <button class="tl" onClick={() => p.zmenSortiment(S.pridejPolozku(s, g.id))} style={{ alignSelf: 'flex-start', marginTop: 12 }}>
        Přidat položku
      </button>
    </div>
  );
}

function ImportSortimentu({ p }: { p: Pokladna }) {
  const vstup = useRef<HTMLInputElement>(null);
  const [nacteny, setNacteny] = useState<Sortiment | null>(null);
  const [chyba, setChyba] = useState('');
  if (p.prodava) return <div class="text">Načíst jiný sortiment jde jen před prvním prodejem akce.</div>;
  const precti = async (soubor: File) => {
    setChyba('');
    setNacteny(null);
    try {
      if (soubor.size > 5 * 1024 * 1024) throw new Error('Soubor je příliš velký.');
      setNacteny(p.prectiImport(new Uint8Array(await soubor.arrayBuffer())));
    } catch (e) {
      setChyba(`${e instanceof Error ? e.message : 'Soubor nejde přečíst.'} Nic se nezměnilo.`);
    }
  };
  const ma = p.stav.sortiment.polozky.length;
  return (
    <>
      <input ref={vstup} type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden onChange={(e) => {
        const f = e.currentTarget.files?.[0];
        e.currentTarget.value = '';
        if (f) void precti(f);
      }} />
      {!nacteny && (
        <button class="tl" style={{ alignSelf: 'flex-start' }} onClick={() => vstup.current?.click()}>
          Načíst sortiment ze souboru
        </button>
      )}
      {chyba && <div class="chyba" role="alert">{chyba}</div>}
      {nacteny && (
        <div class="varovani" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span>
            V souboru: {nacteny.skupiny.map((g) => `${g.nazev} (${nacteny.polozky.filter((x) => x.skupina === g.id).length})`).join(', ')}.
            {ma > 0 && ` Současný sortiment se celý nahradí (položek: ${ma}).`}
          </span>
          <div class="vedle">
            <button class="tl tmavy" onClick={() => { p.importuj(nacteny); setNacteny(null); }}>Načíst</button>
            <button class="tl bily" onClick={() => setNacteny(null)}>Nechat být</button>
          </div>
        </div>
      )}
    </>
  );
}

function OddilSortiment({ p, telefon, uzky, mist, smazPolozku }: { p: Pokladna; telefon: boolean; uzky: boolean; mist: number; smazPolozku: (x: Polozka) => void }) {
  const s = p.stav.sortiment;
  const oblibenych = s.polozky.filter((x) => x.oblibena).length;
  // Každá skupina bez oblíbené položky potřebuje aspoň jedno místo.
  const bezOblibene = telefon ? 0 : s.skupiny.filter((g) => s.polozky.some((x) => x.skupina === g.id) && !s.polozky.some((x) => x.skupina === g.id && x.oblibena)).length;
  const vejdeSe = Math.max(0, mist - bezOblibene);
  const moc = oblibenych > vejdeSe && s.polozky.length > mist + 2;
  return (
    <div class="oddil" style={{ gap: 24 }}>
      <div class="vedle" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <h2>Sortiment</h2>
        <button class="tl" onClick={() => p.ukaz('cenik')}>Vytisknout ceník</button>
      </div>
      <ImportSortimentu p={p} />
      <div class={moc ? 'varovani' : 'text'} role="status">
        {moc
          ? `Oblíbených je ${oblibenych}, na tomhle displeji zůstane místo na ${vejdeSe}. Zbytek se schová pod šipku.`
          : `Položky s hvězdičkou stojí na začátku skupiny a neschovají se pod šipku. Oblíbených: ${oblibenych}, vejde se ${vejdeSe}.`}
      </div>
      {s.skupiny.map((g) => (
        <OddilSkupiny key={g.id} p={p} g={g} telefon={telefon} uzky={uzky} smazPolozku={smazPolozku} />
      ))}
      <button class="tl obrys" onClick={() => p.zmenSortiment(S.pridejSkupinu(s))} style={{ alignSelf: 'flex-start' }}>
        Přidat skupinu
      </button>
    </div>
  );
}

function OddilAkce({ p }: { p: Pokladna }) {
  const { akce, ucet, zakaznickyDisplej } = p.stav;
  const iban = naIban(ucet.cislo);
  const cele = /\/\d{4}$|^CZ\d{22}$/i.test(ucet.cislo.replace(/\s/g, ''));
  const zkusebni = iban ? nakresliQr(textPlatby(ucet, 1)!) : null;
  const [text, barva] = iban
    ? ['Účet je v pořádku.', 'var(--zelena)']
    : !ucet.cislo.trim()
      ? ['Bez účtu platba QR nepůjde.', 'var(--seda)']
      : cele
        ? ['Účet nesedí, zkontroluj číslice.', 'var(--cervena)']
        : ['Napiš celé číslo i s kódem banky, třeba 123456789/0100.', 'var(--seda)'];
  return (
    <div class="oddil">
      <h2>Akce</h2>
      <div class="vedle">
        <label class="pole" style={{ flex: '2 1 260px' }}>
          Název
          <input value={akce.nazev} maxLength={60} placeholder="třeba Předvánoční akce" onInput={(e) => p.zmenAkci({ nazev: e.currentTarget.value })} />
        </label>
        {pinJdeZmenit(akce, p.prodeje) ? (
          <label class="pole" style={{ flex: '1 1 140px' }}>
            PIN, 4 číslice
            <input inputMode="numeric" value={akce.pin} autoComplete="off" onInput={(e) => {
              const t = cislice(e.currentTarget.value, 4);
              e.currentTarget.value = t;
              p.zmenPin(t);
            }} />
          </label>
        ) : (
          <div class="pole" style={{ flex: '1 1 140px' }}>
            PIN
            <div style={{ minHeight: 56, padding: '6px 16px', borderRadius: 10, background: 'var(--klavesa)', lineHeight: 1.1 }}>
              <div style={{ fontSize: 24, fontWeight: 700 }}>{akce.pin}</div>
              <div style={{ fontSize: 16, fontWeight: 500 }}>změna až po uzavření akce</div>
            </div>
          </div>
        )}
        <label class="pole" style={{ flex: '1 1 140px' }}>
          Počáteční stav kasy, Kč
          <Cislo hodnota={akce.pocatecniStav || null} zmena={(n) => p.zmenAkci({ pocatecniStav: n ?? 0 })} />
        </label>
      </div>
      <div class="varovani">Předej PIN někomu, kdo zůstane do konce akce. Zapomenutý PIN obnovit nejde.</div>
      <h3>Platba QR</h3>
      <div class="vedle">
        <label class="pole" style={{ flex: '2 1 260px' }}>
          Číslo účtu nebo IBAN
          <input value={ucet.cislo} autoComplete="off" maxLength={34} onInput={(e) => p.zmenUcet({ cislo: e.currentTarget.value })} />
          <span role="status" style={{ fontSize: 18, color: barva }}>{text}</span>
        </label>
        <label class="pole" style={{ flex: '2 1 220px' }}>
          Jméno příjemce
          <input value={ucet.prijemce} maxLength={35} onInput={(e) => p.zmenUcet({ prijemce: e.currentTarget.value })} />
        </label>
        <label class="pole" style={{ flex: '1 1 160px' }}>
          Variabilní symbol
          <input inputMode="numeric" value={ucet.vs} onInput={(e) => {
            const t = cislice(e.currentTarget.value, 10);
            e.currentTarget.value = t;
            p.zmenUcet({ vs: t });
          }} />
        </label>
        <label class="pole" style={{ flex: '2 1 260px' }}>
          Zpráva pro příjemce
          <input value={ucet.zprava} maxLength={60} onInput={(e) => p.zmenUcet({ zprava: e.currentTarget.value })} />
        </label>
      </div>
      {zkusebni && (
        <div class="vedle" style={{ alignItems: 'center' }}>
          <svg width={220} height={220} viewBox={`-4 -4 ${zkusebni.velikost + 8} ${zkusebni.velikost + 8}`} role="img" aria-label="Zkušební QR kód na 1 Kč" shape-rendering="crispEdges" style={{ flex: 'none' }}>
            <path d={zkusebni.cesta} fill="#16202B" />
          </svg>
          <div class="text" style={{ flex: '1 1 240px' }}>
            <b>Zkušební kód na 1 Kč.</b> Naskenuj ho v bankovní aplikaci a zkontroluj účet a příjemce. Platbu odesílat nemusíš.
          </div>
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, fontSize: 24, fontWeight: 600 }}>
        Displej pro zákazníka
        <button class={zakaznickyDisplej ? 'tl tmavy' : 'tl'} aria-pressed={zakaznickyDisplej} onClick={() => p.prepniDisplej()} style={{ minWidth: 132 }}>
          {zakaznickyDisplej ? 'Zapnutý' : 'Vypnutý'}
        </button>
      </div>
    </div>
  );
}

/** Export se počítá za pořízený, až když obsluha potvrdí, že soubor v tabletu opravdu je. */
function Export({ p, akce, dalsi }: { p: Pokladna; akce: Akce; dalsi?: ComponentChildren }) {
  const [ceka, setCeka] = useState<{ jmeno: string; zmena: number } | null>(null);
  const [chyba, setChyba] = useState('');
  const exportuj = async () => {
    setChyba('');
    setCeka(null);
    try {
      const { jmeno, data, zmena } = p.pripravExport(akce.id);
      if (await predejSoubor(jmeno, data)) setCeka({ jmeno, zmena });
    } catch {
      setChyba('Export se nepovedl. Zkus to znovu.');
    }
  };
  const aktualni = exportJeAktualni(akce);
  return (
    <>
      <div class="text">
        {aktualni ? 'Export je uložený v tabletu a je aktuální.' : akce.exportZmena === null ? 'Export zatím není.' : 'Export je zastaralý, od té doby se evidence změnila. Udělej nový.'}
      </div>
      {chyba && <div class="chyba" role="alert">{chyba}</div>}
      {ceka ? (
        <div class="varovani" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ overflowWrap: 'anywhere' }}>Je soubor {ceka.jmeno} uložený? Podívej se do Souborů nebo Stažených.</span>
          <div class="vedle">
            <button class="tl tmavy" onClick={() => { p.potvrdExport(akce.id, ceka.zmena); setCeka(null); }}>Ano, mám ho</button>
            <button class="tl bily" onClick={exportuj}>Ne, zkusit znovu</button>
          </div>
        </div>
      ) : (
        <div class="vedle">
          <button class="tl tmavy" onClick={exportuj}>Exportovat do Excelu</button>
          {dalsi}
        </div>
      )}
    </>
  );
}

function KonecAkce({ p }: { p: Pokladna }) {
  const { akce } = p.stav;
  const [krok, setKrok] = useState<'' | 'uzavrit' | 'nova'>('');
  const potvrzeni = (text: string, ano: string, udelej: () => void) => (
    <div class="varovani" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {text}
      <div class="vedle">
        <button class="tl tmavy" onClick={() => { udelej(); setKrok(''); }}>{ano}</button>
        <button class="tl bily" onClick={() => setKrok('')}>Nechat být</button>
      </div>
    </div>
  );
  return (
    <div class="oddil">
      <h2>Konec akce</h2>
      <Export
        p={p}
        akce={akce}
        dalsi={akce.uzavrena ? <button class="tl" onClick={() => setKrok('nova')}>Začít novou akci</button> : <button class="tl" onClick={() => setKrok('uzavrit')}>Uzavřít akci</button>}
      />
      {akce.uzavrena && <div class="text">Akce je uzavřená. Pokladna dál počítá, ale prodeje nezapisuje.</div>}
      {krok === 'uzavrit' && potvrzeni('Po uzavření se prodeje přestanou zapisovat. Vrátit se k akci půjde přes PIN.', 'Uzavřít akci', () => p.uzavri())}
      {krok === 'nova' && potvrzeni('Sortiment zůstane, akční ceny a vyprodáno se zruší. Dosavadní akce se přesune do loňských dat a připsat do ní už nepůjde.', 'Začít novou akci', () => p.zacniNovou())}
    </div>
  );
}

function LonskaAkce({ p, akce, smazano }: { p: Pokladna; akce: Akce; smazano: () => void }) {
  const [potvrdit, setPotvrdit] = useState(false);
  const prodeje = p.prodeje.filter((x) => x.akce === akce.id);
  const kdy = prodeje.length ? new Date(prodeje[0].cas).toLocaleDateString('cs-CZ') : '';
  const jde = exportJeAktualni(akce);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h3>{[akce.nazev || 'Akce bez názvu', kdy].filter(Boolean).join(', ')}</h3>
      <Export p={p} akce={akce} dalsi={jde && !potvrdit && <button class="tl" style={{ color: 'var(--cervena)' }} onClick={() => setPotvrdit(true)}>Smazat loňská data</button>} />
      {!jde && <div class="text">Smazat půjde, až bude uložený export.</div>}
      {jde && potvrdit && (
        <div class="varovani" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          Smazat prodeje a statistiku téhle akce? Nejde to vrátit.
          <div class="vedle">
            <button class="tl bily" onClick={() => setPotvrdit(false)}>Nechat být</button>
            <button class="tl cerveny" onClick={() => { p.smazLonskou(akce.id); smazano(); }}>Smazat prodeje</button>
          </div>
        </div>
      )}
    </div>
  );
}

function LonskaData({ p }: { p: Pokladna }) {
  const [dotaz, setDotaz] = useState(false);
  const { lonske, sortiment } = p.stav;
  if (!lonske.length && !dotaz) return null;
  const jdeSortiment = !p.prodava && sortiment.polozky.length > 0;
  return (
    <div class="oddil">
      <h2>Loňská data</h2>
      {dotaz && (
        <div class="varovani" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {jdeSortiment ? 'Prodeje jsou smazané. Smazat i sortiment? Zůstanou jen skupiny.' : 'Prodeje jsou smazané.'}
          <div class="vedle">
            <button class="tl bily" onClick={() => setDotaz(false)}>{jdeSortiment ? 'Nechat sortiment' : 'Dobře'}</button>
            {jdeSortiment && <button class="tl cerveny" onClick={() => { p.vycistiSortiment(); setDotaz(false); }}>Smazat i sortiment</button>}
          </div>
        </div>
      )}
      {lonske.map((a) => (
        <LonskaAkce key={a.id} p={p} akce={a} smazano={() => setDotaz(true)} />
      ))}
    </div>
  );
}

/** DOČASNÉ: výpis, podle kterého se na iPadu pozná, co po klávesnici nebo otočení zůstalo viset. */
function MereniOkna() {
  const [, prekresli] = useState(0);
  useEffect(() => {
    const t = setInterval(() => prekresli((n) => n + 1), 500);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{ fontSize: 14, lineHeight: 1.4, overflowWrap: 'anywhere' }}>
      <b>Měření pro opravu na iPadu (dočasné)</b>
      <div>teď: {zmerOkno()}</div>
      {mereni.toReversed().map((r, i) => <div key={i}>{r}</div>)}
    </div>
  );
}

function Verze({ p }: { p: Pokladna }) {
  const [nova, setNova] = useState(false);
  const [stav, setStav] = useState<'' | 'stahuje' | 'chyba'>('');
  useEffect(() => void jeNovaVerze().then(setNova), []);
  const bezi = p.prodava && !p.stav.akce.uzavrena;
  return (
    <div class="oddil">
      <h2>Verze pokladny</h2>
      <div class="text">
        {__VERZE__}
        {nova && (bezi ? '. Na webu je novější. Nabídne se po uzavření akce, ať se během prodeje nic nemění.' : '. Na webu je novější.')}
      </div>
      {nova && !bezi && (
        <button class="tl tmavy" disabled={stav === 'stahuje'} style={{ alignSelf: 'flex-start' }} onClick={() => { setStav('stahuje'); aktualizuj().catch(() => setStav('chyba')); }}>
          {stav === 'stahuje' ? 'Stahuje se…' : 'Aktualizovat'}
        </button>
      )}
      {stav === 'chyba' && <div class="chyba" role="alert">Aktualizace se nestáhla, pokladna běží dál na dosavadní verzi.</div>}
      {jeApple() && <MereniOkna />}
    </div>
  );
}

export function Administrace({ p, W, H }: { p: Pokladna; W: number; H: number }) {
  const telefon = W < 600;
  const okraj = telefon ? 16 : 32;
  const [smazana, setSmazana] = useState<{ polozka: Polozka; index: number } | null>(null);
  const [ukazChyby, setUkazChyby] = useState(false);
  const chyby = ukazChyby ? p.chybyAdministrace() : [];
  const smazPolozku = (x: Polozka) => {
    const s = p.stav.sortiment;
    setSmazana({ polozka: x, index: s.polozky.findIndex((y) => y.id === x.id) });
    p.zmenSortiment({ ...s, polozky: s.polozky.filter((y) => y.id !== x.id) });
  };
  const vratSmazanou = () => {
    if (!smazana) return;
    const s = p.stav.sortiment;
    p.zmenSortiment({ ...s, polozky: s.polozky.toSpliced(smazana.index, 0, smazana.polozka) });
    setSmazana(null);
  };
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: `12px ${okraj}px`, background: 'var(--tma)', color: '#fff' }}>
        <h1 style={{ fontSize: 30, marginRight: 'auto' }}>Administrace</h1>
        <button class="tl" onClick={() => p.ukazNapovedu('priprava')} style={{ backgroundColor: '#3D4854', color: '#fff' }}>Nápověda</button>
        <button class="tl bily" onClick={() => setUkazChyby(!p.ulozAdministraci())} style={{ padding: '0 36px', fontSize: 26 }}>Uložit</button>
      </div>
      {chyby.length > 0 && (
        <div class="chyba" role="alert" style={{ flex: 'none', borderRadius: 0, padding: `12px ${okraj}px` }}>
          {chyby.slice(0, 3).join(' ')}
          {chyby.length > 3 && ` A další: ${chyby.length - 3}.`}
        </div>
      )}
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: `0 ${okraj}px 48px` }}>
        <Souhrn p={p} />
        <OddilSortiment p={p} telefon={telefon} uzky={W < 1000} mist={mistNaDlazdice(p, W, H)} smazPolozku={smazPolozku} />
        <OddilAkce p={p} />
        <KonecAkce p={p} />
        <LonskaData p={p} />
        <Verze p={p} />
      </div>
      {smazana && (
        <div role="status" style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: `10px ${okraj}px`, background: 'var(--tma)', color: '#fff', fontSize: 22, fontWeight: 600 }}>
          {smazana.polozka.nazev || 'Položka'}: smazáno
          <button class="tl bily" onClick={vratSmazanou}>Vrátit zpět</button>
        </div>
      )}
      {p.obraz.hlaska && <div class="hlaska" role="status" style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}>{p.obraz.hlaska}</div>}
    </div>
  );
}
