import { useRef } from 'preact/hooks';

const PODRZENI_MS = 500;

/** Krátký a dlouhý stisk na jednom tlačítku. Dlouhý vyvolá i pravé tlačítko myši. */
export function usePodrzeni(kratky: () => void, dlouhy: () => void) {
  const r = useRef<{ casovac?: ReturnType<typeof setTimeout>; bylDlouhy: boolean }>({ bylDlouhy: false }).current;
  const spust = () => {
    clearTimeout(r.casovac);
    if (r.bylDlouhy) return;
    r.bylDlouhy = true;
    dlouhy();
  };
  const pust = () => clearTimeout(r.casovac);
  return {
    onPointerDown: () => {
      r.bylDlouhy = false;
      clearTimeout(r.casovac);
      r.casovac = setTimeout(spust, PODRZENI_MS);
    },
    onPointerUp: pust,
    onPointerLeave: pust,
    onPointerCancel: pust,
    onContextMenu: (e: Event) => {
      e.preventDefault();
      spust();
    },
    onClick: () => {
      pust();
      if (r.bylDlouhy) {
        r.bylDlouhy = false;
        return;
      }
      kratky();
    },
  };
}
