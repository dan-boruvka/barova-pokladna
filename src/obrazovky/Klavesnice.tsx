import type { CSSProperties } from 'preact';

const KLAVESY = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '00', '0', '<'];

interface Vlastnosti {
  stisk: (k: string) => void;
  pismo: number;
  vyskaKlavesy?: number;
  podklad?: string;
  /** U PINu je místo „00“ tlačítko Zrušit. */
  zrusit?: () => void;
  style?: CSSProperties;
}

export function Klavesnice({ stisk, pismo, vyskaKlavesy, podklad, zrusit, style }: Vlastnosti) {
  return (
    <div class="klavesnice" style={style}>
      {KLAVESY.map((k) => {
        const jeZrusit = k === '00' && zrusit;
        const slovo = jeZrusit ? 'Zrušit' : k === '<' ? 'Smazat' : null;
        return (
          <button key={k} onClick={() => (jeZrusit ? zrusit() : stisk(k))} aria-label={k === '<' ? 'Smazat číslici' : undefined} style={{ height: vyskaKlavesy, backgroundColor: podklad, fontSize: slovo ? 22 : pismo }}>
            {slovo ?? k}
          </button>
        );
      })}
    </div>
  );
}
