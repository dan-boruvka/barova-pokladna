import { PALETA } from '../logika/barvy';
import { kc } from '../logika/format';
import { MIMO_CENIK, NAZEV_MIMO_CENIK } from '../logika/objednavka';
import { VYSKA_SKUPIN, type Dlazdice as D, type Rozlozeni } from '../logika/rozlozeni';
import { platnaCena } from '../logika/sortiment';
import type { Polozka } from '../logika/typy';
import type { Pokladna } from '../stav/pokladna';
import { Ikona } from './Ikony';
import { pocetRadku, sirkaTextu } from './mereni';
import { usePodrzeni } from './podrzeni';

/** Místo vpravo nahoře pro počet kusů. */
const MISTO_POCTU = 37;
/** Bílé dlaždice, které nejsou položkou sortimentu. */
const BILE = { mimoCenik: NAZEV_MIMO_CENIK, dalsi: 'Další položky' };

interface Miry {
  okraj: number;
  pismo: number;
  pismoCeny: number;
  vejdeSe: (p: { nazev: string; polozka?: Polozka; vRade: number }) => number;
}

/** Jednotná velikost písma pro všechny dlaždice; jen co se nevejde, má menší. */
function zmerPismo(r: Rozlozeni, mezera: number): Miry {
  const okraj = r.vyska < 90 || r.sirka < 125 || r.posouvat ? 6 : 14;
  const sirka = r.sirka - 2 * okraj - 2;
  const vyska = r.vyska - 2 * okraj;
  const ceny = (f: number) => Math.floor(Math.max(14, Math.min(30, Math.max(20, f * 0.85), sirka / sirkaTextu('Vyprodáno', 1, 600))));
  const vejdeSe: Miry['vejdeSe'] = ({ nazev, polozka: p, vRade }) => {
    const sirka = Math.min(r.sirka, (r.plna - mezera * (vRade - 1)) / vRade) - 2 * okraj - 2;
    for (let f = 44; f > 11; f--) {
      const q = ceny(f);
      const akcni = p?.akcniCena !== undefined && !p.vyprodano;
      const naDva = akcni && sirkaTextu('Akce ' + kc(p.akcniCena!), q) + 28 + sirkaTextu(String(p.cena), q, 600) > sirka;
      const cena = naDva ? q * 2.4 + 10 : q * 1.2 + (p?.vyprodano ? okraj / 2 + 2 : 0);
      if (pocetRadku(nazev, f, sirka - (MISTO_POCTU - okraj)) * f * 1.06 + cena <= vyska) return f;
    }
    return 12;
  };
  const velikosti = r.rady
    .flatMap((rada) => rada.map((d) => vejdeSe({ nazev: d.druh === 'polozka' ? d.polozka.nazev : BILE[d.druh], polozka: d.druh === 'polozka' ? d.polozka : undefined, vRade: rada.length })))
    .sort((a, b) => a - b);
  const pismo = velikosti[Math.floor(velikosti.length * 0.15)] ?? 20;
  return { okraj, pismo, pismoCeny: ceny(pismo), vejdeSe };
}

function DlazdicePolozky({ p, polozka, r, m, barva, vRade }: { p: Pokladna; polozka: Polozka; r: Rozlozeni; m: Miry; barva: number; vRade: number }) {
  const { podklad, text } = PALETA[barva];
  const { objednavka, posledniKlic } = p.obraz;
  const kusu = objednavka.filter((x) => x.polozka === polozka.id).reduce((a, x) => a + x.kusu, 0);
  const posledni = objednavka.find((x) => x.klic === posledniKlic)?.polozka === polozka.id;
  const stisk = usePodrzeni(
    () => p.markuj(polozka.id),
    () => p.otevriNabidku(polozka.id),
  );
  const pruh = Math.round(m.pismoCeny * 1.15 + m.okraj * 1.5);
  const akcni = polozka.akcniCena !== undefined && !polozka.vyprodano;
  return (
    <div class="dlazdice" style={{ color: text }}>
      <button
        {...stisk}
        class={polozka.vyprodano ? 'hlavni plochy' : 'hlavni'}
        style={{
          padding: m.okraj,
          color: text,
          backgroundColor: podklad,
          ...(polozka.vyprodano ? { backgroundImage: `linear-gradient(${podklad} calc(100% - ${pruh}px), #D5DCE3 calc(100% - ${pruh}px))` } : {}),
        }}
      >
        <span class="nazev" style={{ fontSize: Math.min(m.pismo, m.vejdeSe({ nazev: polozka.nazev, polozka, vRade })), paddingRight: MISTO_POCTU - m.okraj }}>
          {polozka.nazev}
        </span>
        <span class="cena" style={{ fontSize: m.pismoCeny, color: polozka.vyprodano ? '#3D4854' : text }}>
          {polozka.vyprodano ? (
            'Vyprodáno'
          ) : akcni ? (
            <>
              <span class="akcni">Akce {kc(polozka.akcniCena!)}</span>
              <s>{polozka.cena}</s>
            </>
          ) : (
            kc(platnaCena(polozka))
          )}
        </span>
      </button>
      {polozka.varianty.length > 0 && !polozka.vyprodano && (
        <button
          class="sipkaVariant"
          onClick={() => p.otevriVarianty(polozka.id)}
          aria-label={polozka.nazev + ': vybrat variantu'}
          style={{ width: Math.round(Math.max(r.sirka < 120 ? 44 : 56, Math.min(88, r.sirka - 130))), height: Math.round(Math.max(48, Math.min(88, r.vyska * 0.46))), border: `2px solid ${podklad}` }}
        >
          <Ikona jaka="vpravo" velikost={34} />
        </button>
      )}
      {kusu > 0 && <span class={'pocet' + (posledni ? (kusu % 2 ? ' a' : ' b') : '')}>{kusu}×</span>}
    </div>
  );
}

/** Tenká tlačítka skupin nad dlaždicemi, když se sortiment nevejde celý. */
function TlacitkaSkupin({ p, r }: { p: Pokladna; r: Rozlozeni }) {
  return (
    <div class="tlacitkaSkupin" data-posuv style={{ height: VYSKA_SKUPIN }}>
      {p.stav.sortiment.skupiny
        .filter((g) => r.skupiny.includes(g.id))
        .map((g) => {
          const { podklad, text } = PALETA[g.barva];
          const vybrana = g.id === r.vybrana;
          return (
            <button key={g.id} onClick={() => p.vyberSkupinu(g.id)} aria-pressed={vybrana} style={{ backgroundColor: podklad, color: text, ...(vybrana ? { boxShadow: `inset 0 0 0 4px ${text}` } : {}) }}>
              {g.nazev}
              {vybrana && <Ikona jaka="zavrit" velikost={20} tloustka={4} />}
            </button>
          );
        })}
    </div>
  );
}

export function PlochaDlazdic({ p, r, mezera }: { p: Pokladna; r: Rozlozeni; mezera: number }) {
  const m = zmerPismo(r, mezera);
  const mimo = p.obraz.objednavka.filter((x) => x.polozka === MIMO_CENIK).reduce((a, x) => a + x.kusu, 0);
  const { skupiny } = p.stav.sortiment;
  const barva = (id: string) => skupiny.find((g) => g.id === id)?.barva ?? 0;
  const dlazdice = (d: D, vRade: number) => {
    if (d.druh === 'polozka') return <DlazdicePolozky key={d.polozka.id} p={p} polozka={d.polozka} r={r} m={m} vRade={vRade} barva={barva(d.polozka.skupina)} />;
    return (
      <div class="dlazdice" key={d.druh}>
        <button class="hlavni" onClick={() => (d.druh === 'dalsi' ? p.ukazDalsi(true) : p.otevriMimoCenik())} style={{ padding: m.okraj, backgroundColor: '#fff' }}>
          <span class="nazev" style={{ fontSize: Math.min(m.pismo, m.vejdeSe({ nazev: BILE[d.druh], vRade })) }}>
            {BILE[d.druh]}
          </span>
        </button>
        {d.druh === 'mimoCenik' && mimo > 0 && <span class="pocet">{mimo}×</span>}
      </div>
    );
  };
  const plocha = (
    // Nový klíč = seznam jiné skupiny začíná nahoře.
    <div key={r.vybrana ?? ''} data-posuv={r.posouvat ? '' : undefined} style={{ flex: '1 1 0', minHeight: 0, margin: -8, padding: 8, overflowX: r.posouvat ? 'hidden' : 'visible', overflowY: r.posouvat ? 'auto' : 'visible', display: 'flex', flexDirection: 'column', gap: mezera }}>
      {r.rady.map((rada, i) => (
        <div key={i} style={{ flex: r.posouvat ? `0 0 ${r.vyska}px` : '1 1 0', minHeight: 0, display: 'flex', gap: mezera }}>
          {rada.map((d) => dlazdice(d, rada.length))}
        </div>
      ))}
    </div>
  );
  return (
    <>
      {r.skupiny.length > 0 && <TlacitkaSkupin p={p} r={r} />}
      {plocha}
    </>
  );
}
