import { useEffect } from 'preact/hooks';
import type { Pokladna } from '../stav/pokladna';

/**
 * Číslice podle místa na klávesnici: na české má horní řada bez Shiftu +ěščřžýáíé, ne čísla.
 * Numerická část se řídí znakem, bez NumLocku jsou na ní šipky.
 */
export function cislice(e: Pick<KeyboardEvent, 'code' | 'key'>): string | null {
  return /^Digit(\d)$/.exec(e.code)?.[1] ?? (/^\d$/.test(e.key) ? e.key : null);
}

/** Připojená klávesnice píše do čísel na obrazovce: PIN a částka na kartě, jinak částka od zákazníka. */
export function useKlavesy(p: Pokladna, zaplat: () => void): void {
  useEffect(() => {
    // Kdo chodí po tlačítkách tabulátorem, tomu Enter mačká to vybrané. Po kliknutí myší zůstává
    // vybrané poslední tlačítko a Enter by ho zmáčkl znovu.
    let tabulatorem = false;
    const mys = () => void (tabulatorem = false);
    const klavesa = (e: KeyboardEvent) => {
      if (e.key === 'Tab') tabulatorem = true;
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const { karta, rezim, dal } = p.obraz;
      if (karta && e.key === 'Escape') return p.zavriKartu();
      if (e.target instanceof HTMLInputElement) return;

      const ciselnik = karta?.typ === 'pin' || karta?.typ === 'castka';
      const placeni = !karta && rezim === 'placeni';
      const znak = e.key === 'Backspace' ? '<' : cislice(e);
      if (znak !== null) {
        if (e.repeat && znak !== '<') return;
        if (ciselnik) p.stiskni(znak);
        else if (placeni) p.cislice(znak);
        else return;
        e.preventDefault();
      } else if (e.key === 'Enter' && (karta || placeni)) {
        const vybrane = document.activeElement?.closest(karta ? '.karta button' : '.rychle button');
        if (tabulatorem && vybrane) return;
        e.preventDefault();
        if (e.repeat) return;
        if (karta?.typ === 'castka') p.potvrdCastku();
        else if (karta?.typ === 'vysledek') p.zavriKartu();
        else if (placeni && dal) zaplat(); // bez částky ne, ať dvojí Enter omylem nezaplatí
      }
    };
    document.addEventListener('keydown', klavesa);
    document.addEventListener('pointerdown', mys);
    return () => {
      document.removeEventListener('keydown', klavesa);
      document.removeEventListener('pointerdown', mys);
    };
  }, [p]);
}
