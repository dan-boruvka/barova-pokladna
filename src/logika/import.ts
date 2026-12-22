import { PALETA, volnaBarva } from './barvy';
import { LIST_SORTIMENT, SLOUPCE_SORTIMENTU } from './export';
import { noveId } from './format';
import type { Sortiment } from './typy';
import { ctiList } from './xlsx';

/** Přečte sortiment ze souboru z exportu. Buď celý, nebo chyba se zprávou pro obsluhu; nikdy půlka. */
export function nactiSortiment(data: Uint8Array): Sortiment {
  const listek = ctiList(data, LIST_SORTIMENT);
  if (!listek) throw new Error('V souboru není list Sortiment. Vyber soubor, který vznikl exportem z pokladny.');
  const hlavicka = (listek[0] ?? []).map((x) => String(x ?? '').trim());
  const kde = SLOUPCE_SORTIMENTU.map((n) => hlavicka.indexOf(n));
  const chybi = SLOUPCE_SORTIMENTU.filter((_, i) => kde[i] < 0);
  if (chybi.length) throw new Error(`Na listu Sortiment chybí sloupec ${chybi.join(', ')}.`);

  const s: Sortiment = { skupiny: [], polozky: [] };
  listek.slice(1).forEach((radek, i) => {
    const cislo = i + 2;
    const chyba = (co: string) => new Error(`List Sortiment, řádek ${cislo}: ${co}`);
    const t = kde.map((k) => String(radek[k] ?? '').trim());
    const [nazevSkupiny, barva, nazev, varianta, cenaText, oblibena] = t;
    if (t.every((x) => x === '')) return;
    if (!nazevSkupiny) throw chyba('chybí skupina.');
    let g = s.skupiny.find((x) => x.nazev === nazevSkupiny);
    if (!g) {
      const b = PALETA.findIndex((x) => x.nazev.toLowerCase() === barva.toLowerCase());
      g = { id: noveId(), nazev: nazevSkupiny, barva: b >= 0 ? b : volnaBarva(s.skupiny.map((x) => x.barva)) };
      s.skupiny.push(g);
    }
    if (!nazev) {
      if (varianta || cenaText) throw chyba('chybí název položky.');
      return; // skupina bez položek
    }
    const cena = Number(cenaText.replace(/\s|\u00a0|Kč$/g, '').replace(',', '.'));
    if (!cenaText || !Number.isInteger(cena) || cena <= 0 || cena > 99999) throw chyba(`cena „${cenaText}“ není celé číslo větší než 0.`);
    const uz = s.polozky.find((p) => p.skupina === g.id && p.nazev === nazev);
    if (!uz) {
      s.polozky.push({
        id: noveId(),
        skupina: g.id,
        nazev,
        cena,
        varianty: varianta ? [{ id: noveId(), nazev: varianta, cena }] : [],
        oblibena: oblibena.toLowerCase() === 'ano',
        vyprodano: false,
      });
    } else if (!varianta || !uz.varianty.length || uz.varianty.some((v) => v.nazev === varianta)) {
      throw chyba(`${[nazev, varianta].filter(Boolean).join(' ')} je v souboru dvakrát.`);
    } else uz.varianty.push({ id: noveId(), nazev: varianta, cena });
  });
  if (!s.polozky.length) throw new Error('Na listu Sortiment není žádná položka.');
  // Jediná varianta není z čeho vybírat: je to obyčejná položka.
  s.polozky = s.polozky.map((p) => (p.varianty.length === 1 ? { ...p, varianty: [] } : p));
  return s;
}
