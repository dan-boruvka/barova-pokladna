import * as A from '../logika/akce';
import * as E from '../logika/evidence';
import { vytvorExport } from '../logika/export';
import { kc } from '../logika/format';
import { nactiSortiment } from '../logika/import';
import * as O from '../logika/objednavka';
import { naIban } from '../logika/qr';
import * as S from '../logika/sortiment';
import type { Akce, Platba, Polozka, Prodej, Radek, Sortiment, Stav } from '../logika/typy';
import type { Zmena } from './uloziste';

/** Malý administrační režim se zamkne po takové nečinnosti (rozhodl Dan, doladí se na tabletu). */
export const NECINNOST_MS = 15_000;
/** Za jak dlouho sám zmizí dotaz, jestli zobrazit nápovědu (rozhodl Dan). */
export const DOTAZ_NAPOVEDY_MS = 5_000;

export type CastNapovedy = 'pult' | 'priprava';

/** Co se má stát po zadání PINu. */
export type ZaPinem =
  | { co: 'administrace' }
  | { co: 'pripsat' }
  | { co: 'vyber' | 'vklad' }
  | { co: 'akcni' | 'zrusAkcni' | 'varianta' | 'oblibena' | 'zdarma' | 'sklad'; polozka: string };

/** Karta přes obrazovku; vždy nejvýš jedna. */
export type Karta =
  | { typ: 'nabidka'; polozka: string }
  | { typ: 'varianty'; polozka: string }
  | { typ: 'pin'; pak: ZaPinem; spatne: boolean }
  | { typ: 'castka'; ucel: 'vyber' | 'vklad' | 'mimoCenik' }
  | { typ: 'castka'; ucel: 'akcni' | 'varianta'; polozka: string }
  | { typ: 'castka'; ucel: 'oprava'; prodej: string }
  | { typ: 'kasa' }
  | { typ: 'uzavrena' }
  | { typ: 'had'; prodej: string }
  | { typ: 'hadObjednavka'; zakaznik: number }
  | { typ: 'vysledek'; vratit: number }
  | { typ: 'dotazNapovedy' };

export interface Obraz {
  pohled: 'kasa' | 'administrace' | 'cenik' | 'napoveda';
  /** Která část nápovědy je vidět a kam se z ní vrací. */
  napoveda: { cast: CastNapovedy; zpet: 'kasa' | 'administrace' };
  rezim: 'markovani' | 'placeni' | 'qr';
  objednavka: Radek[];
  posledniKlic: string | null;
  dal: string;
  /** Částku nastavila bankovka, další číslice ji přepíše. */
  dalZBankovky: boolean;
  karta: Karta | null;
  zadani: string;
  nazevVarianty: string;
  odemceno: boolean;
  zbyva: number;
  hlaska: string;
  /** Kolik se vrátilo poslednímu zákazníkovi. */
  posledniVratit: number | null;
  vybranaSkupina: string | null;
  dalsiPolozky: boolean;
  /** Pořadí dlaždic zmrazené po dobu rozpracované objednávky. */
  zmrazeneOblibene: Set<string> | null;
  chybaUlozeni: boolean;
}

const prazdnyObraz = (): Obraz => ({
  pohled: 'kasa',
  napoveda: { cast: 'pult', zpet: 'kasa' },
  rezim: 'markovani',
  objednavka: [],
  posledniKlic: null,
  dal: '',
  dalZBankovky: false,
  karta: null,
  zadani: '',
  nazevVarianty: '',
  odemceno: false,
  zbyva: 0,
  hlaska: '',
  posledniVratit: null,
  vybranaSkupina: null,
  dalsiPolozky: false,
  zmrazeneOblibene: null,
  chybaUlozeni: false,
});

export class Pokladna {
  obraz: Obraz = prazdnyObraz();
  private posluchaci = new Set<() => void>();
  private hlaskaCasovac?: ReturnType<typeof setTimeout>;
  private dotazCasovac?: ReturnType<typeof setTimeout>;
  private zamekCasovac?: ReturnType<typeof setInterval>;
  /** Akce byla právě znovu otevřená; ohlásí se až po prvním připsaném prodeji. */
  private ohlasitOtevreni = false;
  private neulozeno: { prodeje: Map<string, Prodej>; smazane: Set<string> } = { prodeje: new Map(), smazane: new Set() };
  private fronta: Promise<void> = Promise.resolve();

  constructor(
    public stav: Stav,
    public prodeje: Prodej[],
    private uloz: (z: Zmena) => Promise<void>,
  ) {}

  odebirej(f: () => void): () => void {
    this.posluchaci.add(f);
    return () => this.posluchaci.delete(f);
  }

  private ohlas(): void {
    this.posluchaci.forEach((f) => f());
  }

  private zmen(o: Partial<Obraz>): void {
    this.obraz = { ...this.obraz, ...o };
    this.ohlas();
  }

  /** Jediné místo, kudy se mění trvalá data. Co se nepodaří uložit, zkusí se znovu s další změnou. */
  private zapis(stav: Stav, prodeje: Prodej[] = [], smazane: string[] = []): void {
    this.stav = stav;
    if (prodeje.length) {
      const nove = new Map(prodeje.map((p) => [p.id, p]));
      const zname = new Set(this.prodeje.map((p) => p.id));
      this.prodeje = [...this.prodeje.map((p) => nove.get(p.id) ?? p), ...prodeje.filter((p) => !zname.has(p.id))];
    }
    if (smazane.length) this.prodeje = this.prodeje.filter((p) => !smazane.includes(p.id));
    prodeje.forEach((p) => this.neulozeno.prodeje.set(p.id, p));
    smazane.forEach((id) => {
      this.neulozeno.prodeje.delete(id);
      this.neulozeno.smazane.add(id);
    });
    this.ohlas();
    this.zkusUlozit();
  }

  zkusUlozit(): Promise<void> {
    this.fronta = this.fronta.then(async () => {
      const { prodeje, smazane } = this.neulozeno;
      this.neulozeno = { prodeje: new Map(), smazane: new Set() };
      try {
        await this.uloz({ stav: this.stav, prodeje: [...prodeje.values()], smazane: [...smazane] });
        if (this.obraz.chybaUlozeni) this.zmen({ chybaUlozeni: false });
      } catch {
        prodeje.forEach((p, id) => {
          if (!this.neulozeno.prodeje.has(id) && !this.neulozeno.smazane.has(id)) this.neulozeno.prodeje.set(id, p);
        });
        smazane.forEach((id) => this.neulozeno.smazane.add(id));
        this.zmen({ chybaUlozeni: true });
      }
    });
    return this.fronta;
  }

  // --- Čtení ---

  get prodejeAkce(): Prodej[] {
    return this.prodeje.filter((p) => p.akce === this.stav.akce.id);
  }
  get prehled(): E.Prehled {
    return E.prehled(this.stav.akce, this.prodejeAkce);
  }
  get soucet(): number {
    return O.soucet(this.obraz.objednavka);
  }
  get prodava(): boolean {
    return A.maProdeje(this.stav.akce, this.prodeje);
  }
  /** Bez platného účtu se platba QR nikde nenabízí. */
  get qrJde(): boolean {
    return naIban(this.stav.ucet.cislo) !== null;
  }
  /** Než je nastavený PIN, prodávat nejde. */
  get pripravena(): boolean {
    return A.platnyPin(this.stav.akce.pin) && this.stav.sortiment.polozky.length > 0;
  }
  get oblibene(): Set<string> {
    return this.obraz.zmrazeneOblibene ?? S.idOblibenych(this.stav.sortiment);
  }
  polozka(id: string): Polozka | undefined {
    return this.stav.sortiment.polozky.find((p) => p.id === id);
  }

  // --- Hlášky a zamykání ---

  blikni(hlaska: string, ms = 1000): void {
    clearTimeout(this.hlaskaCasovac);
    this.zmen({ hlaska });
    this.hlaskaCasovac = setTimeout(() => this.zmen({ hlaska: '' }), ms);
  }

  /** Odemkne malý administrační režim, nebo mu obnoví odpočet. Při otevřené kartě odpočet stojí. */
  private odemkni(): void {
    clearInterval(this.zamekCasovac);
    let zbyva = NECINNOST_MS;
    this.zmen({ odemceno: true, zbyva: zbyva / 1000 });
    this.zamekCasovac = setInterval(() => {
      if (this.obraz.karta) return;
      zbyva -= 1000;
      if (zbyva <= 0) this.zamkni();
      else this.zmen({ zbyva: zbyva / 1000 });
    }, 1000);
  }

  zamkni(): void {
    clearInterval(this.zamekCasovac);
    this.zmen({ odemceno: false });
    this.blikni('Zamknuto');
  }

  // --- Markování ---

  private vloz(r: Radek): void {
    clearTimeout(this.dotazCasovac);
    this.zmen({
      objednavka: O.pridej(this.obraz.objednavka, r),
      posledniKlic: r.klic,
      rezim: 'markovani',
      dal: '',
      karta: null,
      zmrazeneOblibene: this.oblibene,
    });
    if (this.obraz.odemceno) this.odemkni();
  }

  markuj(id: string, varianta?: string): void {
    const p = this.polozka(id);
    if (!p) return;
    if (p.vyprodano) return this.blikni('Vyprodáno');
    const r = O.novyRadek(p, { varianta });
    if (!(r.cena > 0)) return this.blikni('Chybí cena, doplň ji v administraci', 2000);
    this.vloz(r);
  }

  /** Něco, co v ceníku není (dar, spropitné): zadá se jen cena, bez PINu. */
  otevriMimoCenik(): void {
    clearTimeout(this.dotazCasovac);
    this.zmen({ karta: { typ: 'castka', ucel: 'mimoCenik' }, zadani: '' });
  }

  uber(klic: string): void {
    const objednavka = O.uber(this.obraz.objednavka, klic);
    this.zmen({ objednavka, rezim: 'markovani', dal: '', ...(objednavka.length ? {} : { zmrazeneOblibene: null }) });
    if (this.obraz.odemceno) this.odemkni();
  }

  zpet(): void {
    const { objednavka, posledniKlic } = this.obraz;
    const r = objednavka.find((x) => x.klic === posledniKlic) ?? objednavka[objednavka.length - 1];
    if (r) this.uber(r.klic);
  }

  /** Ukáže jen položky skupiny; ťuknutí na vybranou vrátí společné zobrazení. */
  vyberSkupinu(skupina: string): void {
    this.zmen({ vybranaSkupina: this.obraz.vybranaSkupina === skupina ? null : skupina });
  }
  ukazDalsi(dalsiPolozky: boolean): void {
    this.zmen({ dalsiPolozky, vybranaSkupina: null });
  }

  // --- Placení ---

  celkem(): void {
    const { objednavka, odemceno } = this.obraz;
    if (!objednavka.length) {
      if (odemceno) this.zamkni();
      return;
    }
    // Jen zdarma položky: zapsat rovnou, bez obrazovky placení.
    if (this.soucet === 0) {
      this.zapisProdej('hotovost', null);
      if (!this.obraz.hlaska) this.zamkni();
      else {
        clearInterval(this.zamekCasovac);
        this.zmen({ odemceno: false });
      }
      return;
    }
    if (odemceno) this.zamkni();
    this.zmen({ rezim: 'placeni', dal: '', dalZBankovky: false, karta: null });
  }

  upravitObjednavku(): void {
    this.zmen({ rezim: 'markovani', dal: '' });
  }

  bankovka(castka: number): void {
    this.zmen({ dal: String(Number(this.obraz.dal || 0) + castka), dalZBankovky: true });
  }
  presne(): void {
    this.zmen({ dal: String(this.soucet), dalZBankovky: true });
  }
  cislice(k: string): void {
    const { dal, dalZBankovky } = this.obraz;
    const zaklad = dalZBankovky && k !== '<' ? '' : dal;
    const nove = k === '<' ? zaklad.slice(0, -1) : (zaklad + k).replace(/^0+/, '').slice(0, 5);
    this.zmen({ dal: nove, dalZBankovky: false });
  }

  zaplatQr(): void {
    if (!this.obraz.objednavka.length || this.soucet === 0 || !this.qrJde) return;
    if (this.obraz.odemceno) this.zamkni();
    this.zmen({ rezim: 'qr', karta: null });
  }
  zpetNaHotovost(): void {
    this.zmen({ rezim: 'placeni', dal: '' });
  }

  zaplaceno(): void {
    const { rezim, dal } = this.obraz;
    if (rezim === 'markovani') return;
    const vratit = Number(dal || 0) - this.soucet;
    if (rezim === 'placeni' && dal && vratit < 0) return;
    this.zapisProdej(rezim === 'qr' ? 'qr' : 'hotovost', rezim === 'placeni' && vratit > 0 ? vratit : 0);
  }

  private zapisProdej(platba: Platba, posledniVratit: number | null): void {
    const { akce, sortiment } = this.stav;
    const objednavka = this.obraz.objednavka;
    this.zmen({
      objednavka: [],
      posledniKlic: null,
      rezim: 'markovani',
      dal: '',
      vybranaSkupina: null,
      dalsiPolozky: false,
      zmrazeneOblibene: null,
      posledniVratit,
      karta: null,
    });
    if (akce.uzavrena) return; // jen chytrá kalkulačka
    const cas = Math.max(Date.now(), ...this.prodejeAkce.map((p) => p.zakaznik + 1));
    this.zapis({ ...this.stav, akce: { ...akce, zmena: akce.zmena + 1 } }, E.naProdeje(objednavka, sortiment, akce.id, platba, cas));
    if (this.ohlasitOtevreni) {
      this.ohlasitOtevreni = false;
      this.blikni('Akce je znovu otevřená', 2000);
    }
  }

  // --- Had ---

  private otevriOpravu(karta: Karta): void {
    if (this.stav.akce.uzavrena) return this.blikni('Akce je uzavřená. Oprava jde až po Připsat k akci.', 2500);
    this.zmen({ karta });
  }
  otevriHada(prodej: string): void {
    this.otevriOpravu({ typ: 'had', prodej });
  }
  otevriObjednavkuHada(zakaznik: number): void {
    this.otevriOpravu({ typ: 'hadObjednavka', zakaznik });
  }
  zrusProdej(id: string): void {
    this.oprav(id, (p) => E.zrusProdej(p, Date.now()));
  }
  private oprav(id: string, jak: (p: Prodej) => E.Oprava): void {
    const p = this.prodeje.find((x) => x.id === id);
    if (!p || p.zruseno !== undefined || this.stav.akce.uzavrena) return this.zavriKartu();
    const { prodej, vratit, pohyb } = jak(p);
    this.zapisOpravu({ prodeje: [prodej], vratit, pohyb });
  }
  zrusObjednavku(zakaznik: number): void {
    const o = E.zrusObjednavku(this.prodejeAkce.filter((p) => p.zakaznik === zakaznik), Date.now());
    if (!o.prodeje.length || this.stav.akce.uzavrena) return this.zavriKartu();
    this.zapisOpravu(o);
  }
  private zapisOpravu({ prodeje, vratit, pohyb }: E.OpravaObjednavky): void {
    const akce = this.stav.akce;
    this.zmen({ karta: { typ: 'vysledek', vratit }, zadani: '' });
    this.zapis({ ...this.stav, akce: { ...akce, zmena: akce.zmena + 1, pohyby: pohyb ? [...akce.pohyby, pohyb] : akce.pohyby } }, prodeje);
  }

  // --- Karty, PIN a kontextová nabídka ---

  zavriKartu(): void {
    clearTimeout(this.dotazCasovac);
    this.zmen({ karta: null, zadani: '', nazevVarianty: '' });
  }

  /** Nemá časovač: zavře ji jen volba nebo křížek (rozhodl Dan). */
  otevriNabidku(id: string): void {
    if (!this.polozka(id)) return;
    clearTimeout(this.dotazCasovac);
    this.zmen({ karta: { typ: 'nabidka', polozka: id } });
  }
  otevriVarianty(id: string): void {
    this.zmen({ karta: { typ: 'varianty', polozka: id } });
  }
  /** Otazník na hlavní obrazovce: napřed dotaz, ten sám zmizí, kdyby se ťuklo omylem. */
  otevriDotazNapovedy(): void {
    clearTimeout(this.dotazCasovac);
    this.zmen({ karta: { typ: 'dotazNapovedy' } });
    this.dotazCasovac = setTimeout(() => this.zavriKartu(), DOTAZ_NAPOVEDY_MS);
  }
  /** Nápověda nic nemění: rozdělaná objednávka i otevřená administrace na ni počkají. */
  ukazNapovedu(cast: CastNapovedy): void {
    clearTimeout(this.dotazCasovac);
    const zpet = this.obraz.pohled === 'napoveda' ? this.obraz.napoveda.zpet : this.obraz.pohled === 'administrace' ? 'administrace' : 'kasa';
    this.zmen({ pohled: 'napoveda', napoveda: { cast, zpet }, karta: null });
  }
  zavriNapovedu(): void {
    this.zmen({ pohled: this.obraz.napoveda.zpet });
  }
  otevriKasu(): void {
    if (!A.platnyPin(this.stav.akce.pin)) return this.blikni('Nejdřív nastav PIN v administraci', 2000);
    this.zmen({ karta: { typ: 'kasa' } });
  }

  /** Bez nastaveného PINu není čím zamykat: administrace se otevře rovnou, ať jde PIN nastavit. */
  otevriAdministraci(): void {
    if (!A.platnyPin(this.stav.akce.pin)) return this.zmen({ pohled: 'administrace', karta: null });
    this.zmen({ karta: { typ: 'pin', pak: { co: 'administrace' }, spatne: false }, zadani: '' });
  }

  sPinem(pak: ZaPinem): void {
    clearTimeout(this.dotazCasovac);
    if (this.obraz.odemceno && 'polozka' in pak) return this.proved(pak);
    this.zmen({ karta: { typ: 'pin', pak, spatne: false }, zadani: '' });
  }

  stiskni(k: string): void {
    const karta = this.obraz.karta;
    if (karta?.typ !== 'pin' && karta?.typ !== 'castka') return;
    const delka = karta.typ === 'pin' ? 4 : 5;
    const zadani = k === '<' ? this.obraz.zadani.slice(0, -1) : (this.obraz.zadani + k).slice(0, delka);
    if (karta.typ === 'castka' || zadani.length < 4) {
      return this.zmen({ zadani, ...(karta.typ === 'pin' ? { karta: { ...karta, spatne: false } } : {}) });
    }
    if (zadani !== this.stav.akce.pin) return this.zmen({ zadani: '', karta: { ...karta, spatne: true } });
    this.zmen({ zadani: '' });
    this.proved(karta.pak);
  }

  private proved(z: ZaPinem): void {
    switch (z.co) {
      case 'administrace':
        clearInterval(this.zamekCasovac);
        return this.zmen({ pohled: 'administrace', karta: null, odemceno: false });
      case 'pripsat':
        return this.zmen({ karta: { typ: 'uzavrena' } });
      case 'vyber':
      case 'vklad':
        return this.zmen({ karta: { typ: 'castka', ucel: z.co } });
    }
    const p = this.polozka(z.polozka);
    if (!p) return this.zavriKartu();
    this.odemkni();
    switch (z.co) {
      case 'akcni':
      case 'varianta':
        return this.zmen({ karta: { typ: 'castka', ucel: z.co, polozka: p.id }, zadani: '', nazevVarianty: '' });
      case 'zrusAkcni':
        return this.upravPolozkuZNabidky(p.id, { akcniCena: undefined });
      case 'sklad':
        return this.upravPolozkuZNabidky(p.id, { vyprodano: !p.vyprodano });
      case 'oblibena':
        this.upravPolozkuZNabidky(p.id, { oblibena: !p.oblibena });
        if (this.obraz.objednavka.length) this.blikni('Přeskládá se po zaplacení');
        return;
      case 'zdarma':
        if (p.vyprodano) {
          this.zavriKartu();
          return this.blikni('Vyprodáno');
        }
        return this.vloz(O.novyRadek(p, { zdarma: true }));
    }
  }

  private upravPolozkuZNabidky(id: string, zmena: Partial<Polozka>): void {
    this.zavriKartu();
    this.zmenSortiment(S.zmenPolozku(this.stav.sortiment, id, zmena));
  }

  zmenNazevVarianty(nazevVarianty: string): void {
    this.zmen({ nazevVarianty });
  }

  potvrdCastku(): void {
    const { karta, zadani, nazevVarianty } = this.obraz;
    if (karta?.typ !== 'castka' || !zadani) return;
    const n = Number(zadani);
    switch (karta.ucel) {
      case 'oprava':
        return this.oprav(karta.prodej, (p) => E.upravCenu(p, n, Date.now()));
      case 'mimoCenik':
        if (!n) return;
        return this.vloz(O.radekMimoCenik(n));
      case 'vyber':
      case 'vklad':
        if (!n) return;
        this.zavriKartu();
        return this.pohyb(karta.ucel, n);
    }
    const p = this.polozka(karta.polozka);
    if (!p) return this.zavriKartu();
    if (!n) return this.blikni('Za 0 Kč je volba Položka zdarma', 2000);
    if (karta.ucel === 'varianta' && !nazevVarianty.trim()) return this.blikni('Napiš název varianty', 1500);
    this.upravPolozkuZNabidky(p.id, karta.ucel === 'akcni' ? { akcniCena: n } : S.pridejVariantu(p, nazevVarianty.trim(), n));
    this.odemkni();
  }

  pohyb(druh: 'vyber' | 'vklad', castka: number): void {
    const akce = this.stav.akce;
    const pohyb = { cas: Date.now(), druh, castka: druh === 'vyber' ? -castka : castka };
    this.zapis({ ...this.stav, akce: { ...akce, zmena: akce.zmena + 1, pohyby: [...akce.pohyby, pohyb] } });
    this.blikni((druh === 'vyber' ? 'Vybráno ' : 'Přidáno ') + kc(castka));
  }

  otevriCenu(prodej: string): void {
    this.zmen({ karta: { typ: 'castka', ucel: 'oprava', prodej }, zadani: '' });
  }

  /** Připsat k uzavřené akci = znovu ji otevřít. */
  pripsat(): void {
    this.ohlasitOtevreni = true;
    this.zmen({ karta: null });
    this.zapis({ ...this.stav, akce: { ...this.stav.akce, uzavrena: false } });
  }

  // --- Administrace ---

  zmenSortiment(sortiment: Sortiment): void {
    this.zapis({ ...this.stav, sortiment });
  }
  zmenAkci(zmena: Partial<Pick<Akce, 'nazev' | 'pocatecniStav'>>): void {
    const akce = this.stav.akce;
    this.zapis({ ...this.stav, akce: { ...akce, ...zmena, zmena: akce.zmena + 1 } });
  }
  zmenPin(pin: string): void {
    if (!A.pinJdeZmenit(this.stav.akce, this.prodeje)) return;
    this.zapis({ ...this.stav, akce: { ...this.stav.akce, pin } });
  }
  zmenUcet(zmena: Partial<Stav['ucet']>): void {
    this.zapis({ ...this.stav, ucet: { ...this.stav.ucet, ...zmena } });
  }
  prepniDisplej(): void {
    this.zapis({ ...this.stav, zakaznickyDisplej: !this.stav.zakaznickyDisplej });
  }
  ukaz(pohled: 'administrace' | 'cenik'): void {
    this.zmen({ pohled });
  }

  /** Proč administrace nejde uložit; prázdné pole = jde. */
  chybyAdministrace(): string[] {
    return [...(A.platnyPin(this.stav.akce.pin) ? [] : ['Nastav PIN, 4 číslice.']), ...S.chybySortimentu(this.stav.sortiment)];
  }
  ulozAdministraci(): boolean {
    if (this.chybyAdministrace().length) return false;
    this.zmen({ pohled: 'kasa' });
    this.blikni('Zamknuto');
    return true;
  }

  uzavri(): void {
    this.ohlasitOtevreni = false;
    this.zapis({ ...this.stav, akce: { ...this.stav.akce, uzavrena: true } });
  }
  zacniNovou(): void {
    this.zmen({ posledniVratit: null });
    this.zapis(A.zacniNovou(this.stav));
  }

  private akcePodle(id: string): Akce {
    const a = [this.stav.akce, ...this.stav.lonske].find((x) => x.id === id);
    if (!a) throw new Error('Taková akce v tabletu není.');
    return a;
  }
  /** Připraví soubor. Za pořízený export platí až po `potvrdExport` se stejným číslem změny. */
  pripravExport(id: string): { jmeno: string; data: Uint8Array; zmena: number } {
    const a = this.akcePodle(id);
    const prodeje = this.prodeje.filter((p) => p.akce === id);
    return { ...vytvorExport(a, prodeje, a.sortiment ?? this.stav.sortiment, Date.now()), zmena: a.zmena };
  }
  potvrdExport(id: string, exportZmena: number): void {
    const oznac = (a: Akce): Akce => (a.id === id ? { ...a, exportZmena } : a);
    this.zapis({ ...this.stav, akce: oznac(this.stav.akce), lonske: this.stav.lonske.map(oznac) });
  }
  smazLonskou(id: string): void {
    const stav = A.smazLonskou(this.stav, id);
    this.zapis(stav, [], this.prodeje.filter((p) => p.akce === id).map((p) => p.id));
  }
  vycistiSortiment(): void {
    this.zapis(A.vycistiSortiment(this.stav, this.prodeje));
  }

  /** Přečte soubor, ale nic nezmění; nahrazení potvrdí obsluha přes `importuj`. */
  prectiImport(data: Uint8Array): Sortiment {
    if (this.prodava) throw new Error('Akce už prodává, sortiment nahradit nejde.');
    return nactiSortiment(data);
  }
  importuj(s: Sortiment): void {
    if (this.prodava) return;
    this.zmenSortiment(s);
  }
}
