import { vychoziStav } from '../logika/akce';
import { noveId } from '../logika/format';
import type { Stav } from '../logika/typy';

/** Ukázková akce pro vyzkoušení v prohlížeči. Má vlastní databázi, s ostrou pokladnou se nepotká. */
export function zkusebniStav(): Stav {
  const s = vychoziStav();
  const zbozi: [skupina: number, nazev: string, cena: number, oblibena: boolean, varianty?: [string, number][]][] = [
    [0, 'Čaj', 20, true], [0, 'Punč nealko', 30, true], [0, 'Limonáda', 25, false], [0, 'Voda', 15, false],
    [1, 'Svařák', 50, true], [1, 'Grog', 50, false], [1, 'Slivovice', 40, false, [['velká', 40], ['malá', 25]]], [1, 'Pivo', 40, true],
    [2, 'Topinka', 40, true, [['celá', 40], ['poloviční', 25]]], [2, 'Klobása', 60, false], [2, 'Perník', 20, false], [2, 'Vánočka', 25, false],
  ];
  s.sortiment.polozky = zbozi.map(([g, nazev, cena, oblibena, varianty]) => ({
    id: noveId(),
    skupina: s.sortiment.skupiny[g].id,
    nazev,
    cena,
    varianty: (varianty ?? []).map(([n, c]) => ({ id: noveId(), nazev: n, cena: c })),
    oblibena,
    vyprodano: false,
  }));
  s.akce.nazev = 'Zkouška';
  s.akce.pin = '1234';
  s.akce.pocatecniStav = 2000;
  return s;
}
