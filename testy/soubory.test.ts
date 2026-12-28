// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import jsQR from 'jsqr';
import { describe, expect, it } from 'vitest';
import { vychoziStav } from '../src/logika/akce';
import { listyExportu, vytvorExport } from '../src/logika/export';
import { nactiSortiment } from '../src/logika/import';
import { nakresliQr, naIban, textPlatby } from '../src/logika/qr';
import type { Sortiment } from '../src/logika/typy';
import { ctiList, zapisSesit, type Bunka } from '../src/logika/xlsx';
import { Pokladna } from '../src/stav/pokladna';
import { Uloziste } from '../src/stav/uloziste';
import { ukazka } from './ukazka';

const bezId = (s: Sortiment) =>
  s.skupiny.map((g) => ({
    nazev: g.nazev,
    barva: g.barva,
    polozky: s.polozky.filter((p) => p.skupina === g.id).map((p) => ({ ...p, id: 0, skupina: 0, varianty: p.varianty.map((v) => ({ ...v, id: 0 })) })),
  }));
const SLOUPCE = ['Skupina', 'Barva', 'Položka', 'Varianta', 'Cena', 'Oblíbená'].map((nazev) => ({ nazev }));
const sesit = (...radky: Bunka[][]) => zapisSesit([{ nazev: 'Sortiment', sloupce: SLOUPCE, radky }]);

describe('export a import', () => {
  it('sortiment projde tam a zpátky beze změny, bez účtu a PINu', () => {
    const s = ukazka();
    s.sortiment.polozky[0].nazev = 'Svařák & "med" <1>';
    s.sortiment.polozky[1].oblibena = true;
    const { data } = vytvorExport(s.akce, [], s.sortiment, Date.now());
    expect(bezId(nactiSortiment(data))).toEqual(bezId(s.sortiment));
    const listy = JSON.stringify(listyExportu(s.akce, [], s.sortiment, 0));
    expect(listy).not.toContain('1234');
    expect(listy).not.toContain('2000145399');
  });
  it('Souhrn a Prodeje sedí na korunu s přehledem', () => {
    const p = new Pokladna(ukazka(), [], async () => {});
    p.markuj('svarak'); p.markuj('svarak'); p.celkem(); p.zaplaceno();
    p.markuj('top'); p.markuj('top', 'p'); p.celkem(); p.zaplatQr(); p.zaplaceno();
    p.zrusProdej(p.prodeje[0].id);
    const [souhrn, prodeje, zrusene] = listyExportu(p.stav.akce, p.prodejeAkce, p.stav.sortiment, 0);
    const celkem = souhrn.radky.at(-1)!;
    expect(celkem.slice(4, 8)).toEqual([3, 115, 50, 65]);
    expect(p.prehled.trzba).toBe(115);
    expect(prodeje.radky.reduce((a, r) => a + Number(r[5]), 0)).toBe(115);
    expect(zrusene.radky).toHaveLength(1);
    expect(souhrn.radky.filter((r) => r[0] === 'součet položky')).toHaveLength(1);
  });
  it('zaplacené QR se zrušením ani úpravou ceny v exportu nezmění', () => {
    const p = new Pokladna(ukazka(), [], async () => {});
    p.markuj('svarak'); p.markuj('svarak'); p.markuj('top'); p.celkem(); p.zaplatQr(); p.zaplaceno();
    p.markuj('svarak'); p.celkem(); p.zaplaceno();
    p.otevriCenu(p.prodeje[0].id); p.stiskni('3'); p.stiskni('0'); p.potvrdCastku();
    p.zrusProdej(p.prodeje[2].id);
    const [souhrn, prodeje, zrusene, , akce] = listyExportu(p.stav.akce, p.prodejeAkce, p.stav.sortiment, 0);
    // kusů, tržba, hotově, QR, vratky a doplatky QR
    expect(souhrn.radky.map((r) => [r[0], r[2], ...r.slice(4, 9)])).toEqual([
      ['položka', 'Svařák', 3, 130, 50, 100, -20],
      ['součet skupiny', '', 3, 130, 50, 100, -20],
      ['položka', 'Topinka', 0, 0, 0, 40, -40],
      ['součet skupiny', '', 0, 0, 0, 40, -40],
      ['celkem', '', 3, 130, 50, 140, -60],
    ]);
    const udaj = Object.fromEntries(akce.radky.map((r) => [r[0], r[1]]));
    expect(udaj).toMatchObject({ 'Tržba celkem Kč': 130, 'Z toho hotově Kč': 50, 'Zaplaceno QR Kč': 140, 'Vratky a doplatky QR Kč': -60, 'Výběry a vklady Kč': 0, 'V kase má být Kč': 1990 });
    expect([prodeje.radky.length, zrusene.radky.length]).toEqual([3, 1]);
  });
  it('chybný soubor odmítne celý a řekne řádek', () => {
    expect(() => nactiSortiment(sesit(['Alko', 'Modrá', 'Grog', null, 50, 'ne'], ['Alko', 'Modrá', 'Pivo', null, 'abc', 'ne']))).toThrow('řádek 3');
    expect(() => nactiSortiment(sesit(['Alko', '', 'Grog', '', 50, ''], ['Alko', '', 'Grog', '', 60, '']))).toThrow('dvakrát');
    expect(() => nactiSortiment(new Uint8Array([1, 2, 3]))).toThrow('není sešit');
    expect(() => nactiSortiment(zapisSesit([{ nazev: 'Jiný', sloupce: SLOUPCE, radky: [] }]))).toThrow('není list Sortiment');
    expect(() => nactiSortiment(sesit())).toThrow('žádná položka');
  });
  it('snese ruční úpravy: cenu jako text, prázdný řádek, neznámou barvu', () => {
    const s = nactiSortiment(sesit(['Alko', 'duhová', 'Grog', null, '50 Kč', 'Ano'], [], ['Jídlo', 'žlutá', 'Topinka', 'celá', 40, null], ['Jídlo', null, 'Topinka', 'půl', 25, null]));
    expect(s.polozky.map((p) => [p.nazev, p.cena, p.oblibena, p.varianty.length])).toEqual([['Grog', 50, true, 0], ['Topinka', 40, false, 2]]);
    expect(s.skupiny[1].barva).toBe(2);
  });
  it('načte i soubor, který mezitím uložil jiný tabulkový program', () => {
    const s = nactiSortiment(new Uint8Array(readFileSync('testy/ulozeno-v-libreoffice.xlsx')));
    expect(bezId(s)).toEqual(bezId(ukazka().sortiment));
  });
  it('čte zpátky texty, čísla i prázdné buňky', () => {
    const d = zapisSesit([{ nazev: 'X', sloupce: [{ nazev: 'a' }, { nazev: 'b' }, { nazev: 'c' }], radky: [['ž', null, 5]] }]);
    expect(ctiList(d, 'X')).toEqual([['a', 'b', 'c'], ['ž', null, 5]]);
  });
});

describe('QR platba', () => {
  it('účet se převede na IBAN jen s platným kontrolním součtem', () => {
    expect(naIban('19-2000145399/0800')).toBe('CZ6508000000192000145399');
    expect(naIban('CZ65 0800 0000 1920 0014 5399')).toBe('CZ6508000000192000145399');
    expect(naIban('19-2000145398/0800')).toBeNull();
    expect(naIban('CZ6608000000192000145399')).toBeNull();
    expect(naIban('')).toBeNull();
  });
  it('nakreslený kód se dá přečíst', () => {
    const t = textPlatby({ cislo: '19-2000145399/0800', prijemce: 'Žofie *Nová', vs: '2026', zprava: 'Předvánoční akce' }, 140)!;
    expect(t).toBe('SPD*1.0*ACC:CZ6508000000192000145399*AM:140.00*CC:CZK*RN:Zofie Nova*X-VS:2026*MSG:Predvanocni akce');
    const { velikost, cesta } = nakresliQr(t);
    const m = 4, n = (velikost + 8) * m, px = new Uint8ClampedArray(n * n * 4).fill(255);
    for (const [, x, y] of cesta.matchAll(/M(\d+) (\d+)/g))
      for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) px.fill(0, (((+y + 4) * m + a) * n + (+x + 4) * m + b) * 4, (((+y + 4) * m + a) * n + (+x + 4) * m + b) * 4 + 3);
    expect(jsQR(px, n, n)?.data).toBe(t);
  });
});

describe('úložiště', () => {
  it('uloží a načte stav i prodeje, smazané zmizí', async () => {
    const u = await Uloziste.otevri('test');
    expect((await u.nacti()).stav).toBeUndefined();
    const p = new Pokladna(ukazka(), [], (z) => u.uloz(z));
    p.markuj('svarak'); p.markuj('grog'); p.celkem(); p.zaplaceno(); await p.zkusUlozit();
    const d = await u.nacti();
    expect(d.prodeje).toHaveLength(2);
    expect(d.stav!.akce.pin).toBe('1234');
    await u.uloz({ stav: vychoziStav(), smazane: [d.prodeje[0].id] });
    expect((await u.nacti()).prodeje).toHaveLength(1);
  });
});
