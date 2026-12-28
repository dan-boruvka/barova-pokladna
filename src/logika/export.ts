import { PALETA } from './barvy';
import { platne, prehled, zaplacenoQr } from './evidence';
import type { Akce, Prodej, Sortiment } from './typy';
import { zapisSesit, type Bunka, type List } from './xlsx';

export const LIST_SORTIMENT = 'Sortiment';
export const SLOUPCE_SORTIMENTU = ['Skupina', 'Barva', 'Položka', 'Varianta', 'Cena', 'Oblíbená'];
const ano = (x: boolean): string => (x ? 'ano' : 'ne');

export function listSortiment(s: Sortiment): List {
  const radky = s.skupiny.flatMap((g): Bunka[][] => {
    const barva = PALETA[g.barva].nazev;
    const ve = s.polozky.filter((p) => p.skupina === g.id);
    if (!ve.length) return [[g.nazev, barva, null, null, null, null]];
    return ve.flatMap((p): Bunka[][] =>
      p.varianty.length
        ? p.varianty.map((v) => [g.nazev, barva, p.nazev, v.nazev, v.cena, ano(p.oblibena)])
        : [[g.nazev, barva, p.nazev, null, p.cena, ano(p.oblibena)]],
    );
  });
  return { nazev: LIST_SORTIMENT, sloupce: SLOUPCE_SORTIMENTU.map((nazev, i) => ({ nazev, sirka: [16, 14, 24, 16, 10, 10][i] })), radky };
}

interface Soucet {
  kusu: number;
  trzba: number;
  hotove: number;
  qr: number;
  opravyQr: number;
  akcni: number;
  zdarma: number;
}

/** Zrušené kusy se počítají jen do zaplaceného QR a vratek, aby v každém řádku tržba = hotově + QR + vratky a doplatky. */
function secti(vse: Prodej[]): Soucet {
  const p = platne(vse);
  const trzba = (x: Prodej[]) => x.reduce((a, y) => a + y.cena, 0);
  return {
    kusu: p.length,
    trzba: trzba(p),
    hotove: trzba(p.filter((x) => x.platba === 'hotovost')),
    qr: zaplacenoQr(vse),
    opravyQr: trzba(p.filter((x) => x.platba === 'qr')) - zaplacenoQr(vse),
    akcni: p.filter((x) => x.akcni).length,
    zdarma: p.filter((x) => x.zdarma).length,
  };
}

function podle<T>(pole: T[], klic: (x: T) => string): T[][] {
  const m = new Map<string, T[]>();
  for (const x of pole) m.set(klic(x), [...(m.get(klic(x)) ?? []), x]);
  return [...m.values()];
}

function listSouhrn(prodeje: Prodej[]): List {
  const radky: Bunka[][] = [];
  const pridej = (radek: string, skupina: string, polozka: string, varianta: string, p: Prodej[]) => {
    const s = secti(p);
    radky.push([radek, skupina, polozka, varianta, s.kusu, s.trzba, s.hotove, s.qr, s.opravyQr, s.akcni, s.zdarma]);
  };
  for (const g of podle(prodeje, (p) => p.skupina)) {
    const skupina = g[g.length - 1].nazevSkupiny;
    for (const it of podle(g, (p) => p.polozka)) {
      const nazev = it[it.length - 1].nazev;
      const varianty = podle(it, (p) => p.varianta);
      for (const v of varianty) pridej('položka', skupina, nazev, v[0].varianta, v);
      if (varianty.length > 1) pridej('součet položky', skupina, nazev, '', it);
    }
    pridej('součet skupiny', skupina, '', '', g);
  }
  pridej('celkem', '', '', '', prodeje);
  return {
    nazev: 'Souhrn',
    sloupce: ['Řádek', 'Skupina', 'Položka', 'Varianta', 'Kusů', 'Tržba Kč', 'Hotově Kč', 'QR Kč', 'Vratky a doplatky QR Kč', 'Kusů za akční cenu', 'Kusů zdarma'].map((nazev, i) => ({ nazev, sirka: i < 4 ? 18 : i === 8 ? 26 : i === 9 ? 19 : 12 })),
    radky,
  };
}

const SLOUPCE_PRODEJU = ['Čas', 'Zákazník', 'Skupina', 'Položka', 'Varianta', 'Cena Kč', 'Platba', 'Akční cena', 'Zdarma', 'Upraveno', 'Původní cena Kč'];

function listProdeju(nazev: string, prodeje: Prodej[]): List {
  const poradi = new Map([...new Set(prodeje.map((p) => p.zakaznik))].map((z, i) => [z, i + 1]));
  const zrusene = nazev === 'Zrušené';
  return {
    nazev,
    sloupce: [...SLOUPCE_PRODEJU, ...(zrusene ? ['Zrušeno v'] : [])].map((n) => ({ nazev: n, sirka: n === 'Čas' || n === 'Zrušeno v' ? 20 : 16 })),
    radky: prodeje.map((p) => [
      new Date(p.cas),
      zrusene ? null : poradi.get(p.zakaznik)!,
      p.nazevSkupiny,
      p.nazev,
      p.varianta,
      p.cena,
      p.platba === 'qr' ? 'QR' : 'hotovost',
      ano(p.akcni),
      ano(p.zdarma),
      ano(!!p.upraveno),
      p.upraveno?.puvodniCena ?? null,
      ...(zrusene ? [new Date(p.zruseno!)] : []),
    ]),
  };
}

/** Listy exportu. PIN ani číslo účtu v nich nejsou schválně: soubor putuje mezi lidmi. */
export function listyExportu(akce: Akce, prodeje: Prodej[], sortiment: Sortiment, ted: number): List[] {
  const serazene = [...prodeje].sort((a, b) => a.cas - b.cas);
  const p = prehled(akce, prodeje);
  const druh = { vyber: 'výběr', vklad: 'vklad', 'oprava-qr': 'oprava QR platby z kasy' };
  return [
    listSouhrn(serazene.filter((x) => x.zruseno === undefined || x.platba === 'qr')),
    listProdeju('Prodeje', platne(serazene)),
    listProdeju('Zrušené', serazene.filter((x) => x.zruseno !== undefined)),
    {
      nazev: 'Kasa',
      sloupce: [{ nazev: 'Čas', sirka: 20 }, { nazev: 'Druh', sirka: 24 }, { nazev: 'Částka Kč', sirka: 12 }],
      radky: akce.pohyby.map((x) => [new Date(x.cas), druh[x.druh], x.castka]),
    },
    {
      nazev: 'Akce',
      sloupce: [{ nazev: 'Údaj', sirka: 28 }, { nazev: 'Hodnota', sirka: 28 }],
      radky: [
        ['Název akce', akce.nazev],
        ['Export pořízen', new Date(ted)],
        ['Akce uzavřena', ano(akce.uzavrena)],
        ['Tržba celkem Kč', p.trzba],
        ['Z toho hotově Kč', p.hotove],
        ['Zaplaceno QR Kč', p.qr],
        ['Vratky a doplatky QR Kč', p.opravyQr],
        ['Vydáno zdarma, kusů', p.zdarma],
        ['Počáteční stav kasy Kč', akce.pocatecniStav],
        ['Výběry a vklady Kč', p.pohyby],
        ['V kase má být Kč', p.vKase],
      ],
    },
    listSortiment(sortiment),
  ];
}

export function vytvorExport(akce: Akce, prodeje: Prodej[], sortiment: Sortiment, ted: number): { jmeno: string; data: Uint8Array } {
  const nazev = (akce.nazev.trim() || 'akce').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
  const d = new Date(ted);
  const dve = (n: number) => String(n).padStart(2, '0');
  return {
    jmeno: `pokladna-${nazev}-${d.getFullYear()}-${dve(d.getMonth() + 1)}-${dve(d.getDate())}-${dve(d.getHours())}${dve(d.getMinutes())}.xlsx`,
    data: zapisSesit(listyExportu(akce, prodeje, sortiment, ted)),
  };
}
