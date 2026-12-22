// Rozmístění dlaždic: jdou souvisle za sebou a zvětší se tak, aby zaplnily plochu.
// Co se nevejde v pohodlné velikosti, schová se na konec své skupiny za úzkou šipku.
import type { Polozka } from './typy';

export type Dlazdice = { druh: 'polozka'; polozka: Polozka } | { druh: 'sipka'; skupina: string; skryto: number; otevrena: boolean } | { druh: 'dalsi' };

export interface Rozlozeni {
  rady: Dlazdice[][];
  sirka: number;
  vyska: number;
  /** Kolik dlaždic se vejde v pohodlné velikosti. */
  mist: number;
  posouvat: boolean;
}

export const SIRKA_SIPKY = 60;

interface Plocha {
  sirka: number;
  vyska: number;
  /** Výška bez lišty „Odemčeno“, aby odemčení dlaždice nepřeskládalo. */
  vyskaBezList: number;
  mezera: number;
}

interface Skupina {
  id: string;
  polozky: Polozka[];
  oblibenych: number;
  videt: number;
}

export function rozlozDlazdice(polozky: Polozka[], oblibene: Set<string>, p: Plocha, otevrena: string | null): Rozlozeni {
  const { sirka: W, vyska: H, vyskaBezList: H0, mezera } = p;
  const skupiny: Skupina[] = [];
  for (const it of polozky) {
    let g = skupiny.find((x) => x.id === it.skupina);
    if (!g) skupiny.push((g = { id: it.skupina, polozky: [], oblibenych: 0, videt: 0 }));
    g.polozky.push(it);
    if (oblibene.has(it.id)) g.oblibenych++;
  }
  const naPlochu = (w: number, h: number) => Math.floor((W + mezera) / (w + mezera)) * Math.floor((H0 + mezera) / (h + mezera));
  const mist = Math.max(12, skupiny.length, naPlochu(150, 130));

  if (polozky.length <= mist + 2) skupiny.forEach((g) => (g.videt = g.polozky.length));
  else {
    // Napřed aspoň jedna z každé skupiny, pak oblíbené, zbytek rovnoměrně.
    let zbyva = mist;
    const rozdej = (smi: (g: Skupina) => boolean) => {
      while (zbyva > 0) {
        const g = skupiny.filter(smi).sort((a, b) => a.videt - b.videt)[0];
        if (!g) break;
        g.videt++;
        zbyva--;
      }
    };
    rozdej((g) => g.videt < 1);
    rozdej((g) => g.videt < g.oblibenych);
    rozdej((g) => g.videt < g.polozky.length);
  }

  // Na malém displeji ostatní skupiny při rozvinutí ustoupí.
  const rozvinuta = skupiny.find((g) => g.id === otevrena && g.videt < g.polozky.length);
  if (rozvinuta) {
    const nejvic = naPlochu(112, 72);
    const ostatni = skupiny.filter((g) => g !== rozvinuta);
    let celkem = rozvinuta.polozky.length + ostatni.reduce((a, g) => a + g.videt, 0);
    while (celkem > nejvic) {
      const nejvetsi = (dolni: (g: Skupina) => number) => ostatni.filter((g) => g.videt > dolni(g)).sort((a, b) => b.videt - a.videt)[0];
      const g = nejvetsi((x) => Math.max(2, x.oblibenych)) ?? nejvetsi(() => 2);
      if (!g) break;
      g.videt--;
      celkem--;
    }
  }

  // Šipka se drží poslední dlaždice své skupiny, ať nezačíná řádek sama.
  const bunky: Dlazdice[][] = [];
  for (const g of skupiny) {
    const otevreno = g === rozvinuta;
    const skryto = g.polozky.length - g.videt;
    (otevreno ? g.polozky : g.polozky.slice(0, g.videt)).forEach((polozka) => bunky.push([{ druh: 'polozka', polozka }]));
    if (skryto > 0 && bunky.length) bunky[bunky.length - 1].push({ druh: 'sipka', skupina: g.id, skryto, otevrena: otevreno });
  }
  if (!bunky.length) return { rady: [], sirka: W, vyska: H, mist, posouvat: false };

  let nej: { kvalita: number; sirka: number; vyska: number; rady: Dlazdice[][][] } | null = null;
  for (let sloupcu = 1; sloupcu <= 8; sloupcu++) {
    const radku = Math.ceil(bunky.length / sloupcu);
    const rady: Dlazdice[][][] = [];
    for (let k = 0, i = 0; k < radku; k++) {
      const kolik = Math.ceil((bunky.length - i) / (radku - k));
      rady.push(bunky.slice(i, i + kolik));
      i += kolik;
    }
    const sirka = Math.min(
      ...rady.map((r) => {
        const sipek = r.filter((b) => b.length > 1).length;
        return (W - mezera * (r.length + sipek - 1) - SIRKA_SIPKY * sipek) / r.length;
      }),
    );
    const vyska = (H - mezera * (radku - 1)) / radku;
    const kvalita = Math.min(sirka / (sirka < 130 ? 1.6 : 1.2), (H0 - mezera * (radku - 1)) / radku);
    if (!nej || kvalita > nej.kvalita) nej = { kvalita, sirka, vyska, rady };
  }
  return { rady: nej!.rady.map((r) => r.flat()), sirka: nej!.sirka, vyska: nej!.vyska, mist, posouvat: false };
}

export const MIST_NA_TELEFONU = 5;

/** Telefon: napřed oblíbené, zbytek do pěti podle prodeje, pak „Další položky“. */
export function rozlozTelefon(polozky: Polozka[], oblibene: Set<string>, kusy: Map<string, number>, p: Plocha): Rozlozeni {
  const podleProdeje = polozky.filter((x) => !oblibene.has(x.id)).sort((a, b) => (kusy.get(b.id) ?? 0) - (kusy.get(a.id) ?? 0));
  const vyber = [...polozky.filter((x) => oblibene.has(x.id)), ...podleProdeje].slice(0, MIST_NA_TELEFONU);
  const d: Dlazdice[] = vyber.map((polozka) => ({ druh: 'polozka', polozka }));
  if (polozky.length > MIST_NA_TELEFONU) d.push({ druh: 'dalsi' });
  const rady: Dlazdice[][] = [];
  for (let i = 0; i < d.length; i += 2) rady.push(d.slice(i, i + 2));
  const radku = Math.max(1, rady.length);
  return { rady, sirka: (p.sirka - p.mezera) / 2, vyska: (p.vyska - (radku - 1) * p.mezera) / radku, mist: MIST_NA_TELEFONU, posouvat: false };
}

/** Telefon, celý sortiment: spodní řádek je vidět napůl, ať je poznat, že seznam pokračuje. */
export function rozlozSeznam(polozky: Polozka[], p: Plocha): Rozlozeni {
  const rady: Dlazdice[][] = [];
  for (let i = 0; i < polozky.length; i += 2) rady.push(polozky.slice(i, i + 2).map((polozka) => ({ druh: 'polozka', polozka })));
  const n = Math.max(1, rady.length);
  let vyska = Math.max(84, (p.vyska - p.mezera * (n - 1)) / n);
  const posouvat = vyska * n + p.mezera * (n - 1) > p.vyska + 1;
  if (posouvat) vyska = Math.floor(p.vyska / (Math.floor(p.vyska / (84 + p.mezera) - 0.5) + 0.5) - p.mezera);
  return { rady, sirka: (p.sirka - p.mezera) / 2, vyska, mist: MIST_NA_TELEFONU, posouvat };
}
