import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hlidejPosun } from '../src/obrazovky/posun';

/** Náhrada okna iPadu: výška 800, klávesnice zabere 400 a okno se kvůli ní posune o 300. */
function tablet(apple = true) {
  const vyrez = Object.assign(new EventTarget(), { height: 800, offsetTop: 0, scale: 1 });
  const document = Object.assign(new EventTarget(), { activeElement: null as { tagName: string; blur?: () => void } | null });
  const prekresli = vi.fn();
  const zmensi = vi.fn();
  const okno = Object.assign(new EventTarget(), { navigator: apple ? { standalone: true } : {}, innerHeight: 800, scrollY: 0, visualViewport: vyrez, document, scrollTo: vi.fn(() => void (okno.scrollY = vyrez.offsetTop = 0)) });
  hlidejPosun(okno as unknown as Window, prekresli, zmensi);
  const t = {
    okno,
    vyrez,
    prekresli,
    zmensi,
    pis() {
      document.activeElement = { tagName: 'INPUT', blur: () => t.opust() };
      vyrez.height = 400;
      okno.scrollY = 300;
      vyrez.dispatchEvent(new Event('resize'));
    },
    opust() {
      document.activeElement = { tagName: 'BODY' };
      document.dispatchEvent(new Event('focusout'));
    },
    schovej() {
      vyrez.height = 800;
      vyrez.dispatchEvent(new Event('resize'));
    },
  };
  return t;
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe('posun okna po klávesnici tabletu', () => {
  it('po schování klávesnice se okno vrátí na začátek', () => {
    const t = tablet();
    t.pis();
    t.opust();
    t.schovej();
    vi.runAllTimers();
    expect(t.okno.scrollY).toBe(0);
  });
  it('vrátí se, i když pole zůstane vybrané', () => {
    const t = tablet();
    t.pis();
    t.schovej();
    vi.runAllTimers();
    expect(t.okno.scrollY).toBe(0);
  });
  it('vrátí se, i když visí jen posun výřezu', () => {
    const t = tablet();
    t.vyrez.offsetTop = 24;
    t.opust();
    vi.runAllTimers();
    expect(t.vyrez.offsetTop).toBe(0);
  });
  it('při psaní a při přechodu z pole do pole se okno nehne', () => {
    const t = tablet();
    t.pis();
    vi.runAllTimers();
    t.opust();
    t.pis();
    vi.runAllTimers();
    expect(t.okno.scrollY).toBe(300);
    expect(t.okno.scrollTo).not.toHaveBeenCalled();
  });
  it('bez posunu a při zvětšení prsty nedělá nic', () => {
    const t = tablet();
    t.opust();
    vi.runAllTimers();
    t.vyrez.scale = 2;
    t.vyrez.offsetTop = 100;
    t.vyrez.dispatchEvent(new Event('scroll'));
    vi.runAllTimers();
    expect(t.okno.scrollTo).not.toHaveBeenCalled();
  });  it('když iPad ohlásí posun až se zpožděním a bez události, vrátí ho další pokus', () => {
    const t = tablet();
    t.opust();
    vi.advanceTimersByTime(200);
    t.okno.scrollY = 300;
    vi.runAllTimers();
    expect(t.okno.scrollY).toBe(0);
  });
  it('po psaní a po otočení iPad stránku překreslí, jinak ne', () => {
    const t = tablet();
    t.schovej();
    vi.runAllTimers();
    expect(t.prekresli).not.toHaveBeenCalled();
    t.opust();
    vi.runAllTimers();
    expect(t.prekresli).toHaveBeenCalled();
    t.prekresli.mockClear();
    t.okno.dispatchEvent(new Event('orientationchange'));
    vi.runAllTimers();
    expect(t.prekresli).toHaveBeenCalled();
  });
  it('dokud je vybrané pole, nepřekresluje, kurzor by zmizel', () => {
    const t = tablet();
    t.opust();
    t.pis();
    t.schovej();
    vi.runAllTimers();
    expect(t.prekresli).not.toHaveBeenCalled();
  });
  it('Android nepřekresluje nikdy', () => {
    const t = tablet(false);
    t.opust();
    t.okno.dispatchEvent(new Event('orientationchange'));
    vi.runAllTimers();
    expect(t.prekresli).not.toHaveBeenCalled();
  });
  it('přiblížení, které zůstane po otočení, iPad zruší i s vybraným polem', () => {
    const t = tablet();
    t.pis();
    t.schovej();
    vi.runAllTimers();
    t.zmensi.mockClear();
    t.vyrez.scale = 1.34;
    t.okno.dispatchEvent(new Event('orientationchange'));
    vi.runAllTimers();
    expect(t.zmensi).toHaveBeenCalled();
  });
  it('Android zvětšení nemění', () => {
    const t = tablet(false);
    t.vyrez.scale = 1.34;
    t.okno.dispatchEvent(new Event('orientationchange'));
    vi.runAllTimers();
    expect(t.zmensi).not.toHaveBeenCalled();
  });
  it('když iPad po schování klávesnice nechá pole vybrané, opustí ho a stránku překreslí', () => {
    const t = tablet();
    t.pis();
    vi.runAllTimers();
    t.schovej();
    vi.runAllTimers();
    expect(t.okno.document.activeElement?.tagName).toBe('BODY');
    expect(t.prekresli).toHaveBeenCalled();
  });
  it('klávesnici, která jen problikne, nebere jako schovanou', () => {
    const t = tablet();
    t.pis();
    vi.runAllTimers();
    t.schovej();
    vi.advanceTimersByTime(200);
    t.pis();
    vi.runAllTimers();
    expect(t.okno.document.activeElement?.tagName).toBe('INPUT');
    expect(t.prekresli).not.toHaveBeenCalled();
  });
  it('s připojenou klávesnicí a na Androidu zůstane pole vybrané', () => {
    const pripojena = tablet();
    pripojena.okno.document.activeElement = { tagName: 'INPUT' };
    pripojena.okno.document.dispatchEvent(new Event('focusin'));
    const android = tablet(false);
    android.pis();
    vi.runAllTimers();
    android.schovej();
    vi.runAllTimers();
    for (const t of [pripojena, android]) expect(t.okno.document.activeElement?.tagName).toBe('INPUT');
  });
});
