import { vychoziStav } from '../src/logika/akce';
import type { Polozka, Stav } from '../src/logika/typy';

const pol = (id: string, skupina: string, nazev: string, cena: number, jine: Partial<Polozka> = {}): Polozka => ({
  id, skupina, nazev, cena, varianty: [], oblibena: false, vyprodano: false, ...jine,
});

export function ukazka(): Stav {
  const s = vychoziStav();
  s.sortiment = {
    skupiny: [{ id: 'alko', nazev: 'Alko', barva: 1 }, { id: 'jidlo', nazev: 'Jídlo', barva: 2 }],
    polozky: [
      pol('svarak', 'alko', 'Svařák', 50),
      pol('grog', 'alko', 'Grog', 50),
      pol('top', 'jidlo', 'Topinka', 40, { varianty: [{ id: 'c', nazev: 'celá', cena: 40 }, { id: 'p', nazev: 'poloviční', cena: 25 }] }),
    ],
  };
  s.akce.pin = '1234';
  s.akce.pocatecniStav = 2000;
  s.ucet.cislo = '19-2000145399/0800';
  return s;
}
