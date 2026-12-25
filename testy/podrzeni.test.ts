// @vitest-environment jsdom
import { h, render } from 'preact';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { usePodrzeni } from '../src/obrazovky/podrzeni';

const kratky = vi.fn();
const dlouhy = vi.fn();
let tlacitko: HTMLButtonElement;
const posli = (typ: string) => tlacitko.dispatchEvent(new Event(typ, { bubbles: true }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  document.body.innerHTML = '';
  render(h(() => h('button', usePodrzeni(kratky, dlouhy)), {}), document.body);
  tlacitko = document.querySelector('button')!;
});
afterEach(() => void vi.useRealTimers());

it('po podržení nic nenamarkuje ani druhý click (druhý prst, click prohlížeče)', () => {
  posli('pointerdown'); vi.advanceTimersByTime(600); posli('pointerup');
  tlacitko.click(); tlacitko.click();
  expect(dlouhy).toHaveBeenCalledTimes(1);
  expect(kratky).not.toHaveBeenCalled();
});

it('další ťuknutí po podržení zase markuje', () => {
  posli('pointerdown'); vi.advanceTimersByTime(600); posli('pointerup'); tlacitko.click();
  posli('pointerdown'); vi.advanceTimersByTime(60); posli('pointerup'); tlacitko.click();
  expect(kratky).toHaveBeenCalledTimes(1);
});
