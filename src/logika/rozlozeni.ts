// Rozmístění dlaždic: jdou souvisle za sebou a zvětší se tak, aby zaplnily plochu.
// Co se nevejde v pohodlné velikosti, je dostupné přes tlačítka skupin nad dlaždicemi.
import type { Polozka } from './typy';

export type Dlazdice = { druh: 'polozka'; polozka: Polozka } | { druh: 'mimoCenik' } | { druh: 'dalsi' };

export interface Rozlozeni {
  rady: Dlazdice[][];
  sirka: number;
  vyska: number;
  /** Celá šířka řádku; řádek s víc dlaždicemi než ostatní je má užší. */
  plna: number;
  /** Kolik položek se vejde v pohodlné velikosti, Mimo ceník se nepočítá. */
  mist: number;
  posouvat: boolean;
  /** Skupiny, které mají nad dlaždicemi tlačítko; prázdné = vejde se všechno. */
  skupiny: string[];
  /** Skupina, která je zrovna vybraná; null = společné zobrazení. */
  vybrana: string | null;
}

/** Výška tlačítek skupin. */
export const VYSKA_SKUPIN = 48;
const POHODLNA = { sirka: 150, vyska: 130 };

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

/** Dlaždice položek a za nimi vždy Mimo ceník. */
const dlazdice = (polozky: Polozka[]): Dlazdice[] => [...polozky.map((polozka): Dlazdice => ({ druh: 'polozka', polozka })), { druh: 'mimoCenik' }];
const podTlacitky = (p: Plocha): Plocha => ({ ...p, vyska: p.vyska - VYSKA_SKUPIN - p.mezera, vyskaBezList: p.vyskaBezList - VYSKA_SKUPIN - p.mezera });
const sloupcuNaPlose = (p: Plocha) => Math.max(1, Math.floor((p.sirka + p.mezera) / (POHODLNA.sirka + p.mezera)));
const naPlochu = (p: Plocha) => sloupcuNaPlose(p) * Math.floor((p.vyskaBezList + p.mezera) / (POHODLNA.vyska + p.mezera));

/** Výška řádku v posuvném seznamu: spodní řádek je vidět napůl, ať je poznat, že seznam pokračuje. */
const vyskaPosuvneho = (vyska: number, mezera: number, nejmene: number) => Math.floor(vyska / (Math.max(1, Math.floor(vyska / (nejmene + mezera) - 0.5)) + 0.5) - mezera);

function doRad(d: Dlazdice[], sloupcu: number): Dlazdice[][] {
  const radku = Math.ceil(d.length / sloupcu);
  const rady: Dlazdice[][] = [];
  for (let k = 0, i = 0; k < radku; k++) {
    const kolik = Math.ceil((d.length - i) / (radku - k));
    rady.push(d.slice(i, i + kolik));
    i += kolik;
  }
  return rady;
}

type Mrizka = Pick<Rozlozeni, 'rady' | 'sirka' | 'plna' | 'vyska' | 'posouvat'>;

/** Zvolí počet sloupců tak, aby dlaždice byly co největší a zaplnily plochu. */
function zaplnPlochu(d: Dlazdice[], { sirka: W, vyska: H, vyskaBezList: H0, mezera }: Plocha): Mrizka {
  let nej: (Mrizka & { kvalita: number }) | null = null;
  for (let sloupcu = 1; sloupcu <= 8; sloupcu++) {
    const rady = doRad(d, sloupcu);
    const radku = rady.length;
    const nejvic = Math.max(...rady.map((r) => r.length));
    const sirka = (W - mezera * (nejvic - 1)) / nejvic;
    const vyska = (H - mezera * (radku - 1)) / radku;
    const kvalita = Math.min(sirka / (sirka < 130 ? 1.6 : 1.2), (H0 - mezera * (radku - 1)) / radku);
    if (!nej || kvalita > nej.kvalita) nej = { kvalita, sirka, plna: W, vyska, rady, posouvat: false };
  }
  return nej!;
}

/** Jen jedna skupina: všechny její položky, a když se nevejdou, posouvají se. */
function jednaSkupina(polozky: Polozka[], p: Plocha): Mrizka {
  const d = dlazdice(polozky);
  if (d.length <= naPlochu(p)) return zaplnPlochu(d, p);
  const rady = doRad(d, sloupcuNaPlose(p));
  const nejvic = Math.max(...rady.map((r) => r.length));
  return { rady, plna: p.sirka, sirka: (p.sirka - p.mezera * (nejvic - 1)) / nejvic, vyska: vyskaPosuvneho(p.vyska, p.mezera, POHODLNA.vyska), posouvat: true };
}

export function rozlozDlazdice(polozky: Polozka[], oblibene: Set<string>, cela: Plocha, vybrana: string | null): Rozlozeni {
  const skupiny: Skupina[] = [];
  for (const it of polozky) {
    let g = skupiny.find((x) => x.id === it.skupina);
    if (!g) skupiny.push((g = { id: it.skupina, polozky: [], oblibenych: 0, videt: 0 }));
    g.polozky.push(it);
    if (oblibene.has(it.id)) g.oblibenych++;
  }
  const mistNa = (p: Plocha) => Math.max(12, skupiny.length, naPlochu(p) - 1);
  if (polozky.length <= mistNa(cela) + 2) return { ...zaplnPlochu(dlazdice(polozky), cela), mist: mistNa(cela), skupiny: [], vybrana: null };

  const plocha = podTlacitky(cela);
  const mist = mistNa(plocha);
  const spolecne = { mist, skupiny: skupiny.map((g) => g.id) };
  const jen = skupiny.find((g) => g.id === vybrana);
  if (jen) return { ...jednaSkupina(jen.polozky, plocha), ...spolecne, vybrana: jen.id };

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
  return { ...zaplnPlochu(dlazdice(skupiny.flatMap((g) => g.polozky.slice(0, g.videt))), plocha), ...spolecne, vybrana: null };
}

export const MIST_NA_TELEFONU = 5;

/** Telefon: napřed oblíbené, zbytek do pěti podle prodeje, pak Mimo ceník a „Další položky“. */
export function rozlozTelefon(polozky: Polozka[], oblibene: Set<string>, kusy: Map<string, number>, p: Plocha): Rozlozeni {
  const podleProdeje = polozky.filter((x) => !oblibene.has(x.id)).sort((a, b) => (kusy.get(b.id) ?? 0) - (kusy.get(a.id) ?? 0));
  const vyber = [...polozky.filter((x) => oblibene.has(x.id)), ...podleProdeje].slice(0, MIST_NA_TELEFONU);
  const d = dlazdice(vyber);
  if (polozky.length > MIST_NA_TELEFONU) d.push({ druh: 'dalsi' });
  const rady: Dlazdice[][] = [];
  for (let i = 0; i < d.length; i += 2) rady.push(d.slice(i, i + 2));
  // Pátá položka, Mimo ceník a Další položky se vejdou vedle sebe, čtvrtý řádek by dlaždice zmenšil.
  if (d.length === 7) rady.splice(2, 2, d.slice(4));
  const radku = Math.max(1, rady.length);
  return { rady, plna: p.sirka, sirka: (p.sirka - p.mezera) / 2, vyska: (p.vyska - (radku - 1) * p.mezera) / radku, mist: MIST_NA_TELEFONU, posouvat: false, skupiny: [], vybrana: null };
}

/** Telefon, celý sortiment. Tlačítka skupin má, jen když se nevejde bez posouvání. */
export function rozlozSeznam(polozky: Polozka[], cela: Plocha, vybrana: string | null): Rozlozeni {
  const seznam = (polozek: Polozka[], p: Plocha): Mrizka => {
    const co = dlazdice(polozek);
    const rady: Dlazdice[][] = [];
    for (let i = 0; i < co.length; i += 2) rady.push(co.slice(i, i + 2));
    const n = Math.max(1, rady.length);
    const vyska = Math.max(84, (p.vyska - p.mezera * (n - 1)) / n);
    const posouvat = vyska * n + p.mezera * (n - 1) > p.vyska + 1;
    return { rady, plna: p.sirka, sirka: (p.sirka - p.mezera) / 2, vyska: posouvat ? vyskaPosuvneho(p.vyska, p.mezera, 84) : vyska, posouvat };
  };
  const vse = seznam(polozky, cela);
  if (!vse.posouvat) return { ...vse, mist: MIST_NA_TELEFONU, skupiny: [], vybrana: null };
  const skupiny = [...new Set(polozky.map((x) => x.skupina))];
  const jen = skupiny.find((id) => id === vybrana) ?? null;
  return { ...seznam(jen ? polozky.filter((x) => x.skupina === jen) : polozky, podTlacitky(cela)), mist: MIST_NA_TELEFONU, skupiny, vybrana: jen };
}
