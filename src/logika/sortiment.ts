import { volnaBarva } from './barvy';
import { noveId } from './format';
import type { Polozka, Skupina, Sortiment } from './typy';

/** S čím začíná prázdný tablet, ať je hned vidět, jak pokladna vypadá. Import ho celý nahradí. */
export function vychoziSortiment(): Sortiment {
  const zbozi: [skupina: string, polozky: [nazev: string, cena: number][]][] = [
    ['Nealko', [['Kofola', 30]]],
    ['Alko', [['Rum', 30], ['Slivovice', 30]]],
    ['Jídlo', [['Palačinka', 50]]],
  ];
  const s: Sortiment = { skupiny: [], polozky: [] };
  zbozi.forEach(([nazevSkupiny, polozky], barva) => {
    const skupina = noveId();
    s.skupiny.push({ id: skupina, nazev: nazevSkupiny, barva });
    for (const [nazev, cena] of polozky) s.polozky.push({ id: noveId(), skupina, nazev, cena, varianty: [], oblibena: false, vyprodano: false });
  });
  return s;
}

export function platnaCena(p: Polozka): number {
  return p.akcniCena ?? p.cena;
}

export function zmenPolozku(s: Sortiment, id: string, zmena: Partial<Polozka>): Sortiment {
  return { ...s, polozky: s.polozky.map((p) => (p.id === id ? { ...p, ...zmena } : p)) };
}

export function zmenSkupinu(s: Sortiment, id: string, zmena: Partial<Skupina>): Sortiment {
  return { ...s, skupiny: s.skupiny.map((g) => (g.id === id ? { ...g, ...zmena } : g)) };
}

export function pridejPolozku(s: Sortiment, skupina: string): Sortiment {
  const nova: Polozka = { id: noveId(), skupina, nazev: '', cena: 0, varianty: [], oblibena: false, vyprodano: false };
  return { ...s, polozky: [...s.polozky, nova] };
}

export function pridejSkupinu(s: Sortiment): Sortiment {
  const barva = volnaBarva(s.skupiny.map((g) => g.barva));
  return { ...s, skupiny: [...s.skupiny, { id: noveId(), nazev: '', barva }] };
}

/** První přidaná varianta udělá z dosavadní položky variantu „běžná“, aby se neztratila její cena. */
export function pridejVariantu(p: Polozka, nazev: string, cena: number): Polozka {
  const dosavadni = p.varianty.length ? p.varianty : [{ id: noveId(), nazev: 'běžná', cena: p.cena }];
  return { ...p, varianty: [...dosavadni, { id: noveId(), nazev, cena }] };
}

/** Poslední zbylá varianta se změní zpátky na obyčejnou položku. */
export function smazVariantu(p: Polozka, id: string): Polozka {
  const varianty = p.varianty.filter((v) => v.id !== id);
  const cena = varianty[0]?.cena ?? p.cena;
  return { ...p, cena, varianty: varianty.length > 1 ? varianty : [] };
}

export function zmenVariantu(p: Polozka, id: string, zmena: { nazev?: string; cena?: number }): Polozka {
  const varianty = p.varianty.map((v) => (v.id === id ? { ...v, ...zmena } : v));
  return { ...p, varianty, cena: varianty[0]?.cena ?? p.cena };
}

export function zmenCenu(p: Polozka, cena: number): Polozka {
  return { ...p, cena, varianty: p.varianty.map((v, i) => (i === 0 ? { ...v, cena } : v)) };
}

/** Položky v pořadí, v jakém stojí na obrazovce: po skupinách, v každé napřed oblíbené. */
export function serazene(s: Sortiment, oblibene: Set<string>): Polozka[] {
  return s.skupiny.flatMap((g) => {
    const ve = s.polozky.filter((p) => p.skupina === g.id);
    return [...ve.filter((p) => oblibene.has(p.id)), ...ve.filter((p) => !oblibene.has(p.id))];
  });
}

export function idOblibenych(s: Sortiment): Set<string> {
  return new Set(s.polozky.filter((p) => p.oblibena).map((p) => p.id));
}

/** Soused, se kterým si položka smí prohodit místo: stejná skupina a stejná oblíbenost. */
export function soused(s: Sortiment, id: string, smer: -1 | 1): Polozka | undefined {
  const p = s.polozky.find((x) => x.id === id);
  if (!p) return undefined;
  const rada = s.polozky.filter((x) => x.skupina === p.skupina && x.oblibena === p.oblibena);
  return rada[rada.findIndex((x) => x.id === id) + smer];
}

export function posun(s: Sortiment, id: string, smer: -1 | 1): Sortiment {
  const a = s.polozky.find((x) => x.id === id);
  const b = soused(s, id, smer);
  if (!a || !b) return s;
  return { ...s, polozky: s.polozky.map((x) => (x.id === a.id ? b : x.id === b.id ? a : x)) };
}

/** Co v sortimentu brání prodeji; prázdné pole = v pořádku. */
export function chybySortimentu(s: Sortiment): string[] {
  const chyby: string[] = [];
  for (const g of s.skupiny) if (!g.nazev.trim()) chyby.push('Skupina nemá název.');
  for (const p of s.polozky) {
    const kdo = p.nazev.trim() || 'Položka';
    if (!p.nazev.trim()) chyby.push('Položka nemá název.');
    if (p.varianty.length) {
      for (const v of p.varianty) {
        if (!v.nazev.trim()) chyby.push(`${kdo}: varianta nemá název.`);
        else if (!(v.cena > 0)) chyby.push(`${kdo} ${v.nazev} nemá cenu.`);
      }
    } else if (!(p.cena > 0)) chyby.push(`${kdo} nemá cenu.`);
    if (p.akcniCena !== undefined && !(p.akcniCena > 0)) chyby.push(`${kdo}: akční cena musí být větší než 0.`);
  }
  return chyby;
}
