export function kc(castka: number): string {
  const cislice = String(Math.abs(castka)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  return (castka < 0 ? '−' : '') + cislice + '\u00a0Kč';
}

export function noveId(): string {
  return crypto.randomUUID();
}
