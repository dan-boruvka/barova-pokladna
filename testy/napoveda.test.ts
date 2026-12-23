import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DOTAZ_NAPOVEDY_MS, Pokladna } from '../src/stav/pokladna';
import { ukazka } from './ukazka';

let p: Pokladna;
beforeEach(() => {
  vi.useFakeTimers();
  p = new Pokladna(ukazka(), [], async () => {});
});
afterEach(() => vi.useRealTimers());

describe('nápověda', () => {
  it('dotaz bez ťuknutí sám zmizí a nic nezmění', () => {
    p.markuj('svarak');
    p.otevriDotazNapovedy();
    expect(p.obraz.karta).toMatchObject({ typ: 'dotazNapovedy' });
    vi.advanceTimersByTime(DOTAZ_NAPOVEDY_MS);
    expect(p.obraz).toMatchObject({ karta: null, pohled: 'kasa' });
    expect(p.obraz.objednavka).toHaveLength(1);
  });
  it('z pokladny ukáže část U pultu a po zavření je objednávka beze změny', () => {
    p.markuj('svarak');
    p.otevriDotazNapovedy();
    p.ukazNapovedu('pult');
    vi.advanceTimersByTime(DOTAZ_NAPOVEDY_MS * 2);
    expect(p.obraz).toMatchObject({ pohled: 'napoveda', napoveda: { cast: 'pult', zpet: 'kasa' }, karta: null });
    p.ukazNapovedu('priprava');
    p.zavriNapovedu();
    expect(p.obraz.pohled).toBe('kasa');
    expect(p.obraz.objednavka).toHaveLength(1);
  });
  it('z administrace se vrací do administrace', () => {
    p.ukaz('administrace');
    p.ukazNapovedu('priprava');
    p.ukazNapovedu('pult');
    p.zavriNapovedu();
    expect(p.obraz.pohled).toBe('administrace');
  });
});
