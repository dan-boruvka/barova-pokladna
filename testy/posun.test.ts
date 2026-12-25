import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hlidejPosun } from '../src/obrazovky/posun';

/** Náhrada okna iPadu: výška 800, klávesnice zabere 400 a okno se kvůli ní posune o 300. */
function ipad() {
  const vyrez = Object.assign(new EventTarget(), { height: 800, offsetTop: 0, scale: 1 });
  const document = Object.assign(new EventTarget(), { activeElement: null as { tagName: string } | null });
  const okno = { innerHeight: 800, scrollY: 0, visualViewport: vyrez, document, scrollTo: vi.fn(() => void (okno.scrollY = vyrez.offsetTop = 0)) };
  hlidejPosun(okno as unknown as Window);
  return {
    okno,
    vyrez,
    pis() {
      document.activeElement = { tagName: 'INPUT' };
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
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe('posun okna po klávesnici tabletu', () => {
  it('po schování klávesnice se okno vrátí na začátek', () => {
    const t = ipad();
    t.pis();
    t.opust();
    t.schovej();
    vi.runAllTimers();
    expect(t.okno.scrollY).toBe(0);
  });
  it('vrátí se, i když pole zůstane vybrané', () => {
    const t = ipad();
    t.pis();
    t.schovej();
    vi.runAllTimers();
    expect(t.okno.scrollY).toBe(0);
  });
  it('vrátí se, i když visí jen posun výřezu', () => {
    const t = ipad();
    t.vyrez.offsetTop = 24;
    t.opust();
    vi.runAllTimers();
    expect(t.vyrez.offsetTop).toBe(0);
  });
  it('při psaní a při přechodu z pole do pole se okno nehne', () => {
    const t = ipad();
    t.pis();
    vi.runAllTimers();
    t.opust();
    t.pis();
    vi.runAllTimers();
    expect(t.okno.scrollY).toBe(300);
    expect(t.okno.scrollTo).not.toHaveBeenCalled();
  });
  it('bez posunu a při zvětšení prsty nedělá nic', () => {
    const t = ipad();
    t.opust();
    vi.runAllTimers();
    t.vyrez.scale = 2;
    t.vyrez.offsetTop = 100;
    t.vyrez.dispatchEvent(new Event('scroll'));
    vi.runAllTimers();
    expect(t.okno.scrollTo).not.toHaveBeenCalled();
  });
});
