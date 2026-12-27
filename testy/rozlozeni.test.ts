import { describe, expect, it } from 'vitest';
import { VYSKA_SKUPIN, rozlozDlazdice, rozlozSeznam, rozlozTelefon, type Rozlozeni } from '../src/logika/rozlozeni';
import type { Polozka } from '../src/logika/typy';
import { Pokladna } from '../src/stav/pokladna';
import { ukazka } from './ukazka';

const plocha = { sirka: 700, vyska: 560, vyskaBezList: 560, mezera: 10 };
const polozky = (kolik: Record<string, number>): Polozka[] =>
  Object.entries(kolik).flatMap(([skupina, n]) =>
    Array.from({ length: n }, (_, i) => ({ id: skupina + i, skupina, nazev: skupina + i, cena: 10, varianty: [], oblibena: false, vyprodano: false })),
  );
const ids = (r: Rozlozeni) => r.rady.flat().flatMap((d) => (d.druh === 'polozka' ? [d.polozka.id] : []));
const druhy = (r: Rozlozeni) => r.rady.map((x) => x.map((d) => d.druh));
const vyskaObsahu = (r: Rozlozeni) => r.rady.length * (r.vyska + plocha.mezera) - plocha.mezera;

describe('tlačítka skupin', () => {
  it('když se vejde všechno, nejsou a výběr skupiny nic neskryje', () => {
    const r = rozlozDlazdice(polozky({ alko: 4, jidlo: 4 }), new Set(), plocha, 'jidlo');
    expect(r).toMatchObject({ skupiny: [], vybrana: null, posouvat: false });
    expect(ids(r)).toHaveLength(8);
  });
  it('když se nevejde, má tlačítko každá skupina a dlaždice jim uvolní místo', () => {
    const r = rozlozDlazdice(polozky({ alko: 30, jidlo: 2 }), new Set(['alko29']), plocha, null);
    expect(r.skupiny).toEqual(['alko', 'jidlo']);
    expect(ids(r)).toHaveLength(r.mist);
    expect(ids(r)).toContain('jidlo0');
    expect(vyskaObsahu(r)).toBeCloseTo(plocha.vyska - VYSKA_SKUPIN - plocha.mezera);
  });
  it('vybraná skupina ukáže všechny své položky a žádné cizí, dlouhá se posouvá', () => {
    const vse = polozky({ alko: 30, jidlo: 5 });
    const alko = rozlozDlazdice(vse, new Set(), plocha, 'alko');
    expect(ids(alko)).toEqual(vse.slice(0, 30).map((x) => x.id));
    expect(alko.posouvat).toBe(true);
    expect(vyskaObsahu(alko)).toBeGreaterThan(plocha.vyska);
    const jidlo = rozlozDlazdice(vse, new Set(), plocha, 'jidlo');
    expect(ids(jidlo)).toHaveLength(5);
    expect(jidlo.posouvat).toBe(false);
  });
  it('smazaná vybraná skupina se vrátí do společného zobrazení', () => {
    expect(rozlozDlazdice(polozky({ alko: 30 }), new Set(), plocha, 'jidlo').vybrana).toBeNull();
  });
  it('na telefonu filtrují seznam Další položky', () => {
    const vse = polozky({ alko: 12, jidlo: 12 });
    expect(rozlozSeznam(vse, plocha, null).skupiny).toEqual(['alko', 'jidlo']);
    expect(ids(rozlozSeznam(vse, plocha, 'jidlo'))).toHaveLength(12);
    expect(rozlozSeznam(vse.slice(0, 6), plocha, null).skupiny).toEqual([]);
  });
});

describe('dlaždice Mimo ceník', () => {
  it('je jednou a poslední ve společném zobrazení i v každé skupině', () => {
    const vse = polozky({ alko: 30, jidlo: 5 });
    const male = polozky({ alko: 3 });
    for (const r of [rozlozDlazdice(vse, new Set(), plocha, null), rozlozDlazdice(vse, new Set(), plocha, 'alko'), rozlozDlazdice(vse, new Set(), plocha, 'jidlo'), rozlozDlazdice(male, new Set(), plocha, null), rozlozSeznam(vse, plocha, 'jidlo')]) {
      const d = druhy(r).flat();
      expect(d.filter((x) => x === 'mimoCenik')).toHaveLength(1);
      expect(d[d.length - 1]).toBe('mimoCenik');
    }
  });
  it('na telefonu je vedle Dalších položek a nepřidá řádek', () => {
    const r = rozlozTelefon(polozky({ alko: 8 }), new Set(), new Map(), plocha);
    expect(druhy(r)).toEqual([['polozka', 'polozka'], ['polozka', 'polozka'], ['polozka', 'mimoCenik', 'dalsi']]);
    expect(druhy(rozlozTelefon(polozky({ alko: 3 }), new Set(), new Map(), plocha)).flat()).toEqual(['polozka', 'polozka', 'polozka', 'mimoCenik']);
  });
});

describe('vybraná skupina', () => {
  it('vydrží celou objednávku, další objednávka začíná společným zobrazením', () => {
    const p = new Pokladna(ukazka(), [], async () => {});
    p.vyberSkupinu('jidlo');
    p.markuj('top');
    p.vyberSkupinu('alko');
    p.markuj('grog');
    expect(p.obraz.vybranaSkupina).toBe('alko');
    p.celkem();
    p.upravitObjednavku();
    expect(p.obraz.vybranaSkupina).toBe('alko');
    p.celkem();
    p.zaplaceno();
    expect(p.obraz.vybranaSkupina).toBeNull();
  });
  it('druhé ťuknutí vrátí společné zobrazení', () => {
    const p = new Pokladna(ukazka(), [], async () => {});
    p.vyberSkupinu('jidlo');
    p.vyberSkupinu('jidlo');
    expect(p.obraz.vybranaSkupina).toBeNull();
  });
});
