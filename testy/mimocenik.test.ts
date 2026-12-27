import { beforeEach, describe, expect, it } from 'vitest';
import { listyExportu } from '../src/logika/export';
import { Pokladna } from '../src/stav/pokladna';
import { ukazka } from './ukazka';

let p: Pokladna;
beforeEach(() => {
  p = new Pokladna(ukazka(), [], async () => {});
});
const mimo = (castka: string) => {
  p.otevriMimoCenik();
  [...castka].forEach((k) => p.stiskni(k));
  p.potvrdCastku();
};

describe('mimo ceník', () => {
  it('spropitné dorovná účet a sedí v kase, exportu i hadovi', () => {
    p.markuj('svarak');
    p.markuj('grog');
    p.markuj('top');
    mimo('60');
    expect(p.obraz).toMatchObject({ karta: null, odemceno: false });
    expect(p.soucet).toBe(200);
    p.celkem();
    p.bankovka(200);
    p.zaplaceno();
    expect(p.obraz.posledniVratit).toBe(0);
    expect(p.prehled).toMatchObject({ trzba: 200, hotove: 200, vKase: 2200 });

    const listy = listyExportu(p.stav.akce, p.prodeje, p.stav.sortiment, Date.now());
    const list = (n: string) => listy.find((l) => l.nazev === n)!.radky;
    expect(list('Prodeje').filter((r) => r[3] === 'Mimo ceník').map((r) => [r[2], r[5]])).toEqual([['Mimo ceník', 60]]);
    expect(list('Souhrn').some((r) => r[0] === 'součet skupiny' && r[1] === 'Mimo ceník' && r[5] === 60)).toBe(true);
    expect(list('Sortiment').flat()).not.toContain('Mimo ceník');

    p.zrusProdej(p.prodeje.find((x) => x.nazev === 'Mimo ceník')!.id);
    expect(p.obraz.karta).toMatchObject({ typ: 'vysledek', vratit: 60 });
    expect(p.prehled.vKase).toBe(2140);
  });
  it('za 0 Kč ani bez částky se nic nenamarkuje', () => {
    mimo('');
    mimo('0');
    expect(p.obraz.objednavka).toHaveLength(0);
    expect(p.obraz.karta).toMatchObject({ ucel: 'mimoCenik' });
  });
  it('různé částky jsou zvlášť, stejné se sečtou na řádek', () => {
    mimo('60');
    mimo('60');
    mimo('500');
    expect(p.obraz.objednavka.map((r) => [r.cena, r.kusu])).toEqual([[60, 2], [500, 1]]);
  });
});
