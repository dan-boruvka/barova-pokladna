// Datový model pokladny. Názvy odpovídají slovníku (docs/pojmy.md v repozitáři s dokumentací).

export interface Skupina {
  id: string;
  nazev: string;
  /** Pořadí barvy v PALETA (barvy.ts). */
  barva: number;
}

export interface Varianta {
  id: string;
  nazev: string;
  cena: number;
}

export interface Polozka {
  id: string;
  skupina: string;
  nazev: string;
  /** U položky s variantami se rovná ceně první (výchozí) varianty. */
  cena: number;
  /** Akční cena; u položky s variantami platí jen pro výchozí variantu. */
  akcniCena?: number;
  varianty: Varianta[];
  oblibena: boolean;
  vyprodano: boolean;
}

export interface Sortiment {
  skupiny: Skupina[];
  polozky: Polozka[];
}

export type Platba = 'hotovost' | 'qr';

/** Jeden prodaný kus. Názvy a cena jsou otisk z okamžiku prodeje, pozdější změna sortimentu je nemění. */
export interface Prodej {
  id: string;
  akce: string;
  /** Společné pro všechny kusy jedné zaplacené objednávky. */
  zakaznik: number;
  cas: number;
  polozka: string;
  skupina: string;
  nazevSkupiny: string;
  nazev: string;
  varianta: string;
  cena: number;
  platba: Platba;
  akcni: boolean;
  zdarma: boolean;
  /** Oprava ceny v hadovi: kus zůstává v evidenci s novou cenou. */
  upraveno?: { puvodniCena: number; cas: number };
  /** Zrušení v hadovi: kus se do ničeho nepočítá. */
  zruseno?: number;
}

export type DruhPohybu = 'vyber' | 'vklad' | 'oprava-qr';

export interface Pohyb {
  cas: number;
  druh: DruhPohybu;
  /** Kladná částka do kasy, záporná z kasy. */
  castka: number;
}

export interface Akce {
  id: string;
  nazev: string;
  pin: string;
  pocatecniStav: number;
  uzavrena: boolean;
  pohyby: Pohyb[];
  /** Roste s každou změnou evidence. */
  zmena: number;
  /** Hodnota `zmena` při posledním potvrzeném exportu; null = ještě nebyl. */
  exportZmena: number | null;
  /** Sortiment, se kterým akce skončila; vyplní se při začátku další akce. */
  sortiment?: Sortiment;
}

export interface Ucet {
  cislo: string;
  prijemce: string;
  vs: string;
  zprava: string;
}

/** Všechno, co se ukládá, kromě prodejů (ty mají vlastní úložiště po záznamech). */
export interface Stav {
  verze: 1;
  sortiment: Sortiment;
  akce: Akce;
  lonske: Akce[];
  ucet: Ucet;
  zakaznickyDisplej: boolean;
}

/** Řádek rozpracované objednávky. */
export interface Radek {
  klic: string;
  polozka: string;
  skupina: string;
  /** Jak se ukazuje obsluze a zákazníkovi. */
  popis: string;
  nazev: string;
  varianta: string;
  cena: number;
  akcni: boolean;
  zdarma: boolean;
  kusu: number;
}
