import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { exportJeAktualni, vychoziStav } from '../src/logika/akce';
import { had } from '../src/logika/evidence';
import { NECINNOST_MS, Pokladna } from '../src/stav/pokladna';
import type { Zmena } from '../src/stav/uloziste';
import { ukazka } from './ukazka';

let p: Pokladna;
let ulozeno: Zmena[];
const pin = (x: string) => [...x].forEach((k) => p.stiskni(k));
const zaplat = () => { p.celkem(); p.zaplaceno(); };
const kusy = (id: string) => p.prehled.kusy.get(id) ?? 0;

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2026-12-22T17:00:00') });
  ulozeno = [];
  p = new Pokladna(ukazka(), [], async (z) => { ulozeno.push(z); });
});
afterEach(() => vi.useRealTimers());

describe('markování a placení', () => {
  it('2 svařáky a topinka = 140, z 200 vrátit 60', () => {
    p.markuj('svarak'); p.markuj('svarak'); p.markuj('top');
    expect(p.soucet).toBe(140);
    p.celkem(); p.bankovka(200); p.zaplaceno();
    expect(p.obraz.posledniVratit).toBe(60);
    expect(p.prehled).toMatchObject({ trzba: 140, hotove: 140, qr: 0, vKase: 2140 });
    expect(p.prodeje).toHaveLength(3);
  });
  it('když zákazník dal míň, Zaplaceno nejde', () => {
    p.markuj('svarak'); p.celkem(); p.cislice('2'); p.cislice('0'); p.zaplaceno();
    expect(p.obraz.rezim).toBe('placeni');
    expect(p.prodeje).toHaveLength(0);
  });
  it('QR se zapíše až po potvrzení a do kasy nejde', () => {
    p.markuj('svarak'); p.celkem(); p.zaplatQr();
    expect(p.prodeje).toHaveLength(0);
    p.zaplaceno();
    expect(p.prehled).toMatchObject({ qr: 50, hotove: 0, vKase: 2000 });
  });
  it('bez platného účtu QR nejde', () => {
    p.zmenUcet({ cislo: '123' }); p.markuj('svarak'); p.celkem(); p.zaplatQr();
    expect(p.obraz.rezim).toBe('placeni');
  });
  it('varianta má svou cenu, akční cena platí jen pro výchozí', () => {
    p.sPinem({ co: 'akcni', polozka: 'top' }); pin('1234'); p.stiskni('3'); p.stiskni('0'); p.potvrdCastku();
    p.markuj('top'); p.markuj('top', 'p');
    expect(p.obraz.objednavka.map((r) => [r.popis, r.cena, r.akcni])).toEqual([['Topinka celá', 30, true], ['Topinka poloviční', 25, false]]);
  });
});

describe('PIN a zamykání', () => {
  it('druhá položka zdarma už PIN nechce; Celkem ji zapíše bez placení a zamkne', () => {
    p.sPinem({ co: 'zdarma', polozka: 'svarak' });
    expect(p.obraz.objednavka).toHaveLength(0);
    pin('1234');
    p.sPinem({ co: 'zdarma', polozka: 'top' });
    expect(p.obraz.objednavka).toHaveLength(2);
    p.celkem();
    expect(p.obraz).toMatchObject({ rezim: 'markovani', odemceno: false, hlaska: 'Zamknuto', objednavka: [] });
    expect(p.prehled).toMatchObject({ zdarma: 2, trzba: 0 });
  });
  it('vyprodanou položku nejde vydat ani zdarma, na skladě zase ano', () => {
    p.sPinem({ co: 'sklad', polozka: 'grog' }); pin('1234');
    p.sPinem({ co: 'zdarma', polozka: 'grog' });
    expect(p.obraz).toMatchObject({ objednavka: [], karta: null, hlaska: 'Vyprodáno' });
    p.sPinem({ co: 'sklad', polozka: 'grog' });
    p.sPinem({ co: 'zdarma', polozka: 'grog' });
    expect(p.obraz.objednavka).toHaveLength(1);
  });
  it('špatný PIN nic nepustí', () => {
    p.sPinem({ co: 'zdarma', polozka: 'svarak' }); pin('9999');
    expect(p.obraz.karta).toMatchObject({ typ: 'pin', spatne: true });
    expect(p.obraz.objednavka).toHaveLength(0);
  });
  it('po nečinnosti se zamkne, markování odpočet obnoví, otevřená karta ho zastaví', () => {
    p.sPinem({ co: 'sklad', polozka: 'grog' }); pin('1234');
    vi.advanceTimersByTime(NECINNOST_MS - 1000); p.markuj('svarak');
    vi.advanceTimersByTime(NECINNOST_MS - 1000); expect(p.obraz.odemceno).toBe(true);
    p.otevriVarianty('top'); vi.advanceTimersByTime(30000); expect(p.obraz.odemceno).toBe(true);
    p.zavriKartu(); vi.advanceTimersByTime(1000);
    expect(p.obraz).toMatchObject({ odemceno: false, hlaska: 'Zamknuto' });
    expect(p.polozka('grog')!.vyprodano).toBe(true);
  });
  it('otevřená nabídka odpočet zamčení zastaví, po zavření doběhne', () => {
    p.sPinem({ co: 'sklad', polozka: 'grog' }); pin('1234');
    vi.advanceTimersByTime(5000);
    p.otevriNabidku('svarak'); vi.advanceTimersByTime(60000);
    expect(p.obraz.odemceno).toBe(true);
    p.zavriKartu(); vi.advanceTimersByTime(NECINNOST_MS - 6000);
    expect(p.obraz.odemceno).toBe(true);
    vi.advanceTimersByTime(1000);
    expect(p.obraz).toMatchObject({ odemceno: false, hlaska: 'Zamknuto', objednavka: [] });
  });
  it('citlivá volba: bez PINu zůstane zamčeno, s PINem běží po zavření karty celý odpočet', () => {
    p.otevriNabidku('svarak'); p.sPinem({ co: 'akcni', polozka: 'svarak' }); p.stiskni('1'); p.zavriKartu();
    expect(p.obraz).toMatchObject({ odemceno: false, karta: null });
    p.otevriNabidku('svarak'); p.sPinem({ co: 'akcni', polozka: 'svarak' }); pin('1234');
    expect(p.obraz.karta).toMatchObject({ typ: 'castka', ucel: 'akcni' });
    vi.advanceTimersByTime(60000); p.zavriKartu();
    vi.advanceTimersByTime(NECINNOST_MS - 1000); expect(p.obraz.odemceno).toBe(true);
    vi.advanceTimersByTime(1000); expect(p.obraz).toMatchObject({ odemceno: false, hlaska: 'Zamknuto' });
  });
  it('ruční zamknutí nechá rozpracovanou objednávku a další volba chce PIN znovu', () => {
    p.sPinem({ co: 'zdarma', polozka: 'grog' }); pin('1234');
    p.zamkni();
    expect(p.obraz).toMatchObject({ odemceno: false, hlaska: 'Zamknuto' });
    expect(p.obraz.objednavka).toHaveLength(1);
    p.sPinem({ co: 'zdarma', polozka: 'grog' });
    expect(p.obraz.karta).toMatchObject({ typ: 'pin' });
  });
  it('prázdná objednávka a Celkem jen zamkne', () => {
    p.sPinem({ co: 'sklad', polozka: 'grog' }); pin('1234'); p.celkem();
    expect(p.obraz).toMatchObject({ odemceno: false, hlaska: 'Zamknuto', rezim: 'markovani' });
  });
  it('odemčený malý režim nepustí do administrace ani do kasy bez PINu', () => {
    p.sPinem({ co: 'sklad', polozka: 'grog' }); pin('1234');
    p.otevriAdministraci(); expect(p.obraz.pohled).toBe('kasa');
    p.sPinem({ co: 'vyber' }); expect(p.obraz.karta).toMatchObject({ typ: 'pin' });
  });
  it('nabídka podržené dlaždice čeká na volbu, sama nic nenamarkuje ani se nezavře', () => {
    p.otevriNabidku('svarak'); vi.advanceTimersByTime(60000);
    expect(p.obraz).toMatchObject({ karta: { typ: 'nabidka', polozka: 'svarak' }, objednavka: [] });
    p.markuj('svarak');
    expect(p.obraz.karta).toBeNull();
    expect(p.soucet).toBe(50);
    p.zmenSortiment({ ...p.stav.sortiment, polozky: p.stav.sortiment.polozky.map((x) => ({ ...x, vyprodano: true })) });
    p.otevriNabidku('grog'); vi.advanceTimersByTime(60000);
    expect(p.soucet).toBe(50);
    expect(p.obraz.karta).toMatchObject({ typ: 'nabidka', polozka: 'grog' });
  });
  it('PIN jde změnit před prvním prodejem a po uzavření, jinak ne', () => {
    p.zmenPin('1111'); expect(p.stav.akce.pin).toBe('1111');
    p.markuj('svarak'); zaplat();
    p.zmenPin('2222'); expect(p.stav.akce.pin).toBe('1111');
    p.uzavri(); p.zmenPin('2222'); expect(p.stav.akce.pin).toBe('2222');
  });
});

describe('had', () => {
  beforeEach(() => { p.markuj('svarak'); p.markuj('svarak'); p.markuj('svarak'); });
  const posledni = () => had(p.prodejeAkce)[0].polozky[0].prodeje.at(-1)!.id;
  it('zrušení vrátí cenu a kus zmizí ze statistiky', () => {
    zaplat(); p.zrusProdej(posledni());
    expect(p.obraz.karta).toEqual({ typ: 'vysledek', vratit: 50 });
    expect(kusy('svarak')).toBe(2);
    expect(p.prehled.vKase).toBe(2100);
  });
  it('úprava ceny nechá prodej v evidenci s příznakem a kus zmizí z hada', () => {
    zaplat(); p.otevriCenu(posledni()); p.stiskni('3'); p.stiskni('0'); p.potvrdCastku();
    expect(p.obraz.karta).toEqual({ typ: 'vysledek', vratit: 20 });
    expect(kusy('svarak')).toBe(3);
    expect(p.prehled.trzba).toBe(130);
    expect(p.prodeje.filter((x) => x.upraveno?.puvodniCena === 50)).toHaveLength(1);
    expect(had(p.prodejeAkce)[0].polozky[0].prodeje).toHaveLength(2);
  });
  it('vratka u QR jde z kasy', () => {
    p.celkem(); p.zaplatQr(); p.zaplaceno(); p.zrusProdej(posledni());
    expect(p.prehled).toMatchObject({ trzba: 100, hotove: 0, qr: 150, opravyQr: -50, pohyby: 0, vKase: 1950 });
  });
  it('snížení a zvýšení ceny u QR nechá zaplacené QR beze změny, rozdíl jde přes kasu', () => {
    p.celkem(); p.zaplatQr(); p.zaplaceno();
    p.otevriCenu(posledni()); p.stiskni('3'); p.stiskni('0'); p.potvrdCastku();
    expect(p.prehled).toMatchObject({ trzba: 130, qr: 150, opravyQr: -20, vKase: 1980 });
    p.otevriCenu(posledni()); p.stiskni('6'); p.stiskni('0'); p.potvrdCastku();
    expect(p.obraz.karta).toEqual({ typ: 'vysledek', vratit: -10 });
    expect(p.prehled).toMatchObject({ trzba: 140, qr: 150, opravyQr: -10, vKase: 1990 });
  });
  it('výběr z kasy se s vratkou QR nemíchá', () => {
    p.celkem(); p.zaplatQr(); p.zaplaceno(); p.zrusProdej(posledni()); p.pohyb('vyber', 500);
    expect(p.prehled).toMatchObject({ qr: 150, opravyQr: -50, pohyby: -500, vKase: 1450 });
  });
  it('ťuknutí na cenu zruší celou objednávku a jen ji', () => {
    zaplat(); p.markuj('svarak'); p.markuj('svarak'); p.markuj('top'); zaplat();
    p.otevriObjednavkuHada(had(p.prodejeAkce)[0].zakaznik);
    expect(p.prehled.trzba).toBe(290);
    p.zrusObjednavku(had(p.prodejeAkce)[0].zakaznik);
    expect(p.obraz.karta).toEqual({ typ: 'vysledek', vratit: 140 });
    expect(p.prehled).toMatchObject({ trzba: 150, vKase: 2150 });
    expect(had(p.prodejeAkce)).toHaveLength(1);
    expect(p.prodeje.filter((x) => x.zruseno !== undefined)).toHaveLength(3);
  });
  it('zrušená QR objednávka s upravenou cenou: z kasy jde jen to, co zákazníkovi zbývá', () => {
    p.celkem(); p.zaplatQr(); p.zaplaceno();
    p.otevriCenu(posledni()); p.stiskni('3'); p.stiskni('0'); p.potvrdCastku(); // 20 Kč už vráceno
    p.zrusObjednavku(p.prodeje[0].zakaznik);
    expect(p.obraz.karta).toEqual({ typ: 'vysledek', vratit: 130 });
    expect(p.prehled).toMatchObject({ qr: 150, opravyQr: -150, trzba: 0, vKase: 2000 - 150 });
  });
  it('po uzavření akce objednávku zrušit nejde', () => {
    zaplat(); p.uzavri(); p.zrusObjednavku(p.prodeje[0].zakaznik);
    expect(kusy('svarak')).toBe(3);
  });
  it('drží posledních 20 zákazníků', () => {
    zaplat();
    for (let i = 0; i < 25; i++) { p.markuj('grog'); zaplat(); }
    expect(had(p.prodejeAkce)).toHaveLength(20);
    expect(new Set(p.prodeje.map((x) => x.zakaznik)).size).toBe(26);
  });
});

describe('kasa', () => {
  it('2000 + 140 − 500 = 1640', () => {
    p.markuj('svarak'); p.markuj('svarak'); p.markuj('top'); zaplat();
    p.sPinem({ co: 'vyber' }); pin('1234'); p.stiskni('5'); p.stiskni('00'); p.potvrdCastku();
    expect(p.prehled.vKase).toBe(1640);
  });
});

describe('konec akce', () => {
  it('po uzavření se prodej spočítá, ale nezapíše; připsání se ohlásí po prvním prodeji', () => {
    p.markuj('svarak'); zaplat(); p.uzavri();
    p.markuj('svarak'); p.celkem(); p.bankovka(100); p.zaplaceno();
    expect(p.obraz.posledniVratit).toBe(50);
    expect(p.prodeje).toHaveLength(1);
    p.sPinem({ co: 'pripsat' }); pin('1234'); p.pripsat();
    expect(p.obraz.hlaska).toBe('');
    p.markuj('svarak'); zaplat();
    expect(p.obraz.hlaska).toBe('Akce je znovu otevřená');
    expect(p.prodeje).toHaveLength(2);
  });
  it('oprava v hadovi po uzavření evidenci nezmění', () => {
    p.markuj('svarak'); zaplat(); p.uzavri();
    p.otevriHada(p.prodeje[0].id); expect(p.obraz.karta).toBeNull();
    p.zrusProdej(p.prodeje[0].id); expect(kusy('svarak')).toBe(1);
  });
  it('BLOKUJÍCÍ: bez aktuálního exportu se loňská akce nesmaže', () => {
    p.markuj('svarak'); zaplat();
    const id = p.stav.akce.id;
    const e = p.pripravExport(id);
    p.markuj('svarak'); zaplat(); // přibylo po přípravě exportu
    p.potvrdExport(id, e.zmena);
    expect(exportJeAktualni(p.stav.akce)).toBe(false);
    p.uzavri(); p.zacniNovou();
    expect(() => p.smazLonskou(id)).toThrow();
    expect(p.prodeje).toHaveLength(2);
    p.potvrdExport(id, p.pripravExport(id).zmena); p.smazLonskou(id);
    expect(p.prodeje).toHaveLength(0);
    expect(p.stav.sortiment.polozky).toHaveLength(3);
  });
  it('nová akce: sortiment zůstane, akční ceny, vyprodáno a PIN ne', () => {
    p.zmenSortiment({ ...p.stav.sortiment, polozky: p.stav.sortiment.polozky.map((x) => ({ ...x, vyprodano: true, akcniCena: 10 })) });
    p.uzavri(); p.zacniNovou();
    expect(p.stav.akce.pin).toBe('');
    expect(p.stav.sortiment.polozky.every((x) => !x.vyprodano && x.akcniCena === undefined)).toBe(true);
    expect(p.stav.lonske[0].sortiment!.polozky[0].akcniCena).toBe(10);
  });
  it('sortiment rozjeté akce smazat nejde', () => {
    p.markuj('svarak'); zaplat();
    expect(() => p.vycistiSortiment()).toThrow();
  });
});

describe('ukládání', () => {
  it('neuložený prodej se ohlásí a uloží se s další změnou', async () => {
    vi.useRealTimers();
    let rozbite = true;
    const zapsano: string[] = [];
    p = new Pokladna(ukazka(), [], async (z) => { if (rozbite) throw new Error('plno'); z.prodeje?.forEach((x) => zapsano.push(x.id)); });
    p.markuj('svarak'); zaplat(); await p.zkusUlozit();
    expect(p.obraz.chybaUlozeni).toBe(true);
    rozbite = false; await p.zkusUlozit();
    expect(p.obraz.chybaUlozeni).toBe(false);
    expect(zapsano).toEqual(p.prodeje.map((x) => x.id));
  });
});

describe('prázdný tablet', () => {
  it('má výchozí položky a po nastavení PINu jde prodávat', () => {
    p = new Pokladna(vychoziStav(), [], async () => {});
    expect(p.stav.sortiment.polozky.map((x) => [x.nazev, x.cena])).toEqual([['Kofola', 30], ['Rum', 30], ['Slivovice', 30], ['Palačinka', 50]]);
    expect(p.pripravena).toBe(false);
    p.zmenPin('1234');
    expect(p.pripravena).toBe(true);
  });
});

describe('oblíbené', () => {
  it('během objednávky se pořadí nemění, po zaplacení ano', () => {
    p.markuj('svarak');
    p.sPinem({ co: 'oblibena', polozka: 'grog' }); pin('1234');
    expect(p.obraz.hlaska).toBe('Přeskládá se po zaplacení');
    expect(p.oblibene.has('grog')).toBe(false);
    zaplat();
    expect(p.oblibene.has('grog')).toBe(true);
  });
});
