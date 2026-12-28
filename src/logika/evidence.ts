import { noveId } from './format';
import { MIMO_CENIK, NAZEV_MIMO_CENIK } from './objednavka';
import type { Akce, Platba, Pohyb, Prodej, Radek, Sortiment } from './typy';

/** Objednávka se po zaplacení rozpadne na prodeje: jeden kus = jeden záznam. */
export function naProdeje(radky: Radek[], s: Sortiment, akce: string, platba: Platba, cas: number): Prodej[] {
  return radky.flatMap((r) =>
    Array.from({ length: r.kusu }, () => ({
      id: noveId(),
      akce,
      zakaznik: cas,
      cas,
      polozka: r.polozka,
      skupina: r.skupina,
      nazevSkupiny: s.skupiny.find((g) => g.id === r.skupina)?.nazev ?? (r.skupina === MIMO_CENIK ? NAZEV_MIMO_CENIK : ''),
      nazev: r.nazev,
      varianta: r.varianta,
      cena: r.cena,
      platba,
      akcni: r.akcni,
      zdarma: r.zdarma,
    })),
  );
}

export interface OpravaObjednavky {
  prodeje: Prodej[];
  vratit: number;
  pohyb?: Pohyb;
}

export interface Oprava {
  prodej: Prodej;
  /** Kladné = vrátit zákazníkovi, záporné = zákazník doplatí. */
  vratit: number;
  /** Rozdíl u QR platby jde z kasy (do kasy), i když prodej v hotovosti nebyl. */
  pohyb?: Pohyb;
}

function oprava(puvodni: Prodej, prodej: Prodej, vratit: number, cas: number): Oprava {
  return puvodni.platba === 'qr' && vratit !== 0
    ? { prodej, vratit, pohyb: { cas, druh: 'oprava-qr', castka: -vratit } }
    : { prodej, vratit };
}

export function zrusProdej(p: Prodej, cas: number): Oprava {
  return oprava(p, { ...p, zruseno: cas }, p.cena, cas);
}

export function upravCenu(p: Prodej, cena: number, cas: number): Oprava {
  return oprava(p, { ...p, cena, upraveno: { puvodniCena: p.cena, cas } }, p.cena - cena, cas);
}

/** Zruší všechny ještě platné kusy jedné objednávky, i ty s upravenou cenou. */
export function zrusObjednavku(kusy: Prodej[], cas: number): OpravaObjednavky {
  const opravy = platne(kusy).map((p) => zrusProdej(p, cas));
  const zKasy = opravy.reduce((a, o) => a + (o.pohyb?.castka ?? 0), 0);
  return {
    prodeje: opravy.map((o) => o.prodej),
    vratit: opravy.reduce((a, o) => a + o.vratit, 0),
    pohyb: zKasy ? { cas, druh: 'oprava-qr', castka: zKasy } : undefined,
  };
}

export const platne = (prodeje: Prodej[]): Prodej[] => prodeje.filter((p) => p.zruseno === undefined);
const trzba = (prodeje: Prodej[]): number => prodeje.reduce((a, p) => a + p.cena, 0);

/** Kolik zákazníci opravdu zaplatili QR kódem. Zrušení ani úprava ceny to nemění, rozdíl jde vždy přes kasu. */
export const zaplacenoQr = (prodeje: Prodej[]): number =>
  prodeje.filter((p) => p.platba === 'qr').reduce((a, p) => a + (p.upraveno?.puvodniCena ?? p.cena), 0);

export interface Prehled {
  /** Cena platných prodejů = hotove + qr + opravyQr. */
  trzba: number;
  hotove: number;
  /** Zaplaceno QR, včetně kusů později zrušených (`zaplacenoQr`). */
  qr: number;
  /** Vratky (záporné) a doplatky (kladné) k QR platbám, vyřízené přes kasu. */
  opravyQr: number;
  zdarma: number;
  /** Vklady − výběry, bez oprav QR plateb. */
  pohyby: number;
  /** Počáteční stav + tržba hotově + vklady − výběry − vratky z QR plateb. */
  vKase: number;
  /** Prodané kusy podle id položky, varianty dohromady. */
  kusy: Map<string, number>;
}

export function prehled(akce: Akce, prodeje: Prodej[]): Prehled {
  const p = platne(prodeje);
  const hotove = trzba(p.filter((x) => x.platba === 'hotovost'));
  const soucet = (pohyby: Pohyb[]) => pohyby.reduce((a, x) => a + x.castka, 0);
  const opravyQr = soucet(akce.pohyby.filter((x) => x.druh === 'oprava-qr'));
  const pohyby = soucet(akce.pohyby.filter((x) => x.druh !== 'oprava-qr'));
  const kusy = new Map<string, number>();
  for (const x of p) kusy.set(x.polozka, (kusy.get(x.polozka) ?? 0) + 1);
  return {
    trzba: trzba(p),
    hotove,
    qr: zaplacenoQr(prodeje),
    opravyQr,
    zdarma: p.filter((x) => x.zdarma).length,
    pohyby,
    vKase: akce.pocatecniStav + hotove + pohyby + opravyQr,
    kusy,
  };
}

export interface PolozkaHada {
  popis: string;
  skupina: string;
  cena: number;
  /** Prodeje schované pod jedním tlačítkem; oprava se týká posledního z nich. */
  prodeje: Prodej[];
}

export interface ZakaznikHada {
  zakaznik: number;
  soucet: number;
  polozky: PolozkaHada[];
}

export const DELKA_HADA = 20;

/** Poslední zákazníci od nejnovějšího. Zrušené a už upravené kusy v hadovi nejsou. */
export function had(prodeje: Prodej[], delka = DELKA_HADA): ZakaznikHada[] {
  const podle = new Map<number, Prodej[]>();
  for (const p of platne(prodeje)) podle.set(p.zakaznik, [...(podle.get(p.zakaznik) ?? []), p]);
  return [...podle.entries()]
    .sort((a, b) => b[0] - a[0])
    .slice(0, delka)
    .map(([zakaznik, kusy]) => {
      const polozky = new Map<string, PolozkaHada>();
      for (const p of kusy) {
        if (p.upraveno) continue;
        const klic = [p.polozka, p.varianta, p.cena, p.zdarma].join('|');
        const uz = polozky.get(klic);
        if (uz) uz.prodeje.push(p);
        else {
          const popis = [p.nazev, p.varianta, p.zdarma ? 'zdarma' : ''].filter(Boolean).join(' ');
          polozky.set(klic, { popis, skupina: p.skupina, cena: p.cena, prodeje: [p] });
        }
      }
      return { zakaznik, soucet: trzba(kusy), polozky: [...polozky.values()] };
    })
    .filter((z) => z.polozky.length > 0);
}
