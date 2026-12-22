import { noveId } from './format';
import { vychoziSortiment } from './sortiment';
import type { Akce, Prodej, Stav } from './typy';

export function novaAkce(): Akce {
  return { id: noveId(), nazev: '', pin: '', pocatecniStav: 0, uzavrena: false, pohyby: [], zmena: 0, exportZmena: null };
}

export function vychoziStav(): Stav {
  return {
    verze: 1,
    sortiment: vychoziSortiment(),
    akce: novaAkce(),
    lonske: [],
    ucet: { cislo: '', prijemce: '', vs: '', zprava: '' },
    zakaznickyDisplej: true,
  };
}

/** Akce začíná prvním prodejem: od té chvíle je PIN pevný a import zavřený. */
export function maProdeje(akce: Akce, prodeje: Prodej[]): boolean {
  return prodeje.some((p) => p.akce === akce.id);
}

export function pinJdeZmenit(akce: Akce, prodeje: Prodej[]): boolean {
  return akce.uzavrena || !maProdeje(akce, prodeje);
}

export const platnyPin = (pin: string): boolean => /^\d{4}$/.test(pin);

/** Export platí, jen když po něm evidence nepřibyla ani se nezměnila. */
export function exportJeAktualni(akce: Akce): boolean {
  return akce.exportZmena !== null && akce.exportZmena === akce.zmena;
}

/** Další akce: stará se odloží i se svým sortimentem, nový začne bez akčních cen a vyprodaného zboží. */
export function zacniNovou(s: Stav): Stav {
  if (!s.akce.uzavrena) throw new Error('Novou akci jde začít až po uzavření té dosavadní.');
  return {
    ...s,
    lonske: [{ ...s.akce, sortiment: s.sortiment }, ...s.lonske],
    akce: novaAkce(),
    sortiment: {
      ...s.sortiment,
      polozky: s.sortiment.polozky.map(({ akcniCena: _akcni, ...p }) => ({ ...p, vyprodano: false })),
    },
  };
}

/** BLOKUJÍCÍ KONTROLA: loňská akce se bez aktuálního exportu nesmaže. */
export function smazLonskou(s: Stav, id: string): Stav {
  const akce = s.lonske.find((a) => a.id === id);
  if (!akce) throw new Error('Taková akce v tabletu není.');
  if (!exportJeAktualni(akce)) throw new Error('Bez aktuálního exportu smazat nejde.');
  return { ...s, lonske: s.lonske.filter((a) => a.id !== id) };
}

/** Smaže položky, skupiny nechá. Rozjeté akci sortiment vzít nejde. */
export function vycistiSortiment(s: Stav, prodeje: Prodej[]): Stav {
  if (maProdeje(s.akce, prodeje)) throw new Error('Akce už prodává, sortiment smazat nejde.');
  return { ...s, sortiment: { ...s.sortiment, polozky: [] } };
}
