// Skutečná šířka textu v písmu pokladny, aby se název dlaždice vešel celý.
export const PISMO = "'Barlow Semi Condensed', 'Arial Narrow', sans-serif";
const platno = document.createElement('canvas').getContext('2d')!;
let pamet = new Map<string, number>();

/** Šířka textu o velikosti 1 px; ostatní velikosti se dopočítají. */
export function sirkaTextu(text: string, velikost: number, tucnost = 700): number {
  const klic = tucnost + text;
  let s = pamet.get(klic);
  if (s === undefined) {
    platno.font = `${tucnost} 100px ${PISMO}`;
    s = platno.measureText(text).width / 100;
    pamet.set(klic, s);
  }
  return s * velikost;
}

/** Kolik řádků text zabere; 99, když se některé slovo nevejde na šířku. */
export function pocetRadku(text: string, velikost: number, sirka: number): number {
  let radku = 1;
  let x = 0;
  const mezera = sirkaTextu(' ', velikost);
  for (const slovo of text.split(' ')) {
    const w = sirkaTextu(slovo, velikost);
    if (w > sirka) return 99;
    if (x && x + mezera + w > sirka) {
      radku++;
      x = w;
    } else x += (x ? mezera : 0) + w;
  }
  return radku;
}

/** Písmo se načítá až po startu; pak je potřeba měřit znovu. */
export async function nactiPismo(): Promise<void> {
  await Promise.all([700, 600].map((t) => document.fonts.load(`${t} 20px 'Barlow Semi Condensed'`, 'Čaj Kč')));
  pamet = new Map();
}
