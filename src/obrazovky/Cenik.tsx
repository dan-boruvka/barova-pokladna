import { PALETA } from '../logika/barvy';
import { kc } from '../logika/format';
import type { Pokladna } from '../stav/pokladna';

export function Cenik({ p, W }: { p: Pokladna; W: number }) {
  const { skupiny, polozky } = p.stav.sortiment;
  const radku = polozky.reduce((a, x) => a + Math.max(1, x.varianty.length), 0);
  const mnoho = radku > 16;
  return (
    <div class="cenik" style={{ height: '100%', overflowY: 'auto', background: '#fff' }}>
      <div class="netisknout" style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '12px 24px', background: 'var(--tma)' }}>
        <button class="tl" onClick={() => p.ukaz('administrace')} style={{ backgroundColor: '#3D4854', color: '#fff' }}>Zpět</button>
        <button class="tl bily" onClick={() => window.print()}>Vytisknout</button>
      </div>
      <div style={{ maxWidth: 794, margin: '0 auto', padding: `44px ${W < 600 ? 16 : 56}px`, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <h1 style={{ fontSize: W < 600 ? 60 : 88, lineHeight: 1 }}>Ceník</h1>
        {skupiny.map((g) => {
          const ve = polozky.filter((x) => x.skupina === g.id);
          if (!ve.length) return null;
          const b = PALETA[g.barva];
          return (
            <div key={g.id} style={{ breakInside: 'avoid' }}>
              <h2 style={{ marginBottom: 4, padding: '6px 16px', borderRadius: 8, background: b.podklad, color: b.text, fontSize: 34, printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }}>{g.nazev}</h2>
              {ve.flatMap((x) => (x.varianty.length ? x.varianty.map((v) => [`${x.nazev} ${v.nazev}`, v.cena] as const) : [[x.nazev, x.cena] as const])).map(([nazev, cena]) => (
                <div key={nazev} style={{ display: 'flex', justifyContent: 'space-between', gap: 24, padding: `${mnoho ? 4 : 6}px 16px`, fontSize: mnoho ? 24 : 32, fontWeight: 600, borderBottom: '1px solid #A9B4BF' }}>
                  <span>{nazev}</span>
                  <b style={{ whiteSpace: 'nowrap' }}>{kc(cena)}</b>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
