import type { Polozka, Radek } from './typy';
import { platnaCena } from './sortiment';

export function soucet(radky: { cena: number; kusu: number }[]): number {
  return radky.reduce((a, r) => a + r.cena * r.kusu, 0);
}

/** Řádek pro jeden kus položky. Bez `varianta` jde o výchozí variantu, na kterou platí akční cena. */
export function novyRadek(p: Polozka, volba: { varianta?: string; zdarma?: boolean } = {}): Radek {
  const v = p.varianty.find((x) => x.id === volba.varianta) ?? p.varianty[0];
  const vychozi = !v || v.id === p.varianty[0]?.id;
  const zdarma = volba.zdarma === true;
  const akcni = !zdarma && vychozi && p.akcniCena !== undefined;
  const cena = zdarma ? 0 : vychozi ? platnaCena(p) : v!.cena;
  const popis = [p.nazev, v?.nazev, zdarma ? 'zdarma' : ''].filter(Boolean).join(' ');
  return {
    klic: [p.id, v?.id ?? '', cena, zdarma].join('|'),
    polozka: p.id,
    skupina: p.skupina,
    popis,
    nazev: p.nazev,
    varianta: v?.nazev ?? '',
    cena,
    akcni,
    zdarma,
    kusu: 1,
  };
}

/** Id položky i skupiny pro prodej mimo ceník; v sortimentu nejsou. */
export const MIMO_CENIK = 'mimo-cenik';
export const NAZEV_MIMO_CENIK = 'Mimo ceník';

/** Řádek pro něco, co v ceníku není: známá je jen cena. */
export function radekMimoCenik(cena: number): Radek {
  return {
    klic: [MIMO_CENIK, cena].join('|'),
    polozka: MIMO_CENIK,
    skupina: MIMO_CENIK,
    popis: NAZEV_MIMO_CENIK,
    nazev: NAZEV_MIMO_CENIK,
    varianta: '',
    cena,
    akcni: false,
    zdarma: false,
    kusu: 1,
  };
}

export function pridej(radky: Radek[], r: Radek): Radek[] {
  return radky.some((x) => x.klic === r.klic)
    ? radky.map((x) => (x.klic === r.klic ? { ...x, kusu: x.kusu + 1 } : x))
    : [...radky, r];
}

export function uber(radky: Radek[], klic: string): Radek[] {
  return radky.map((x) => (x.klic === klic ? { ...x, kusu: x.kusu - 1 } : x)).filter((x) => x.kusu > 0);
}
