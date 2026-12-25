import { useRef } from 'preact/hooks';

const PODRZENI_MS = 500;

/**
 * Prohlížeč může po zvednutí prstu poslat ještě vlastní click. Karta, kterou podržení otevřelo, už je
 * v tu chvíli pod prstem, takže by click vybral volbu nebo kartu zavřel. Do dalšího stisku se proto zahodí.
 * Ťuknutí z tuknuti.ts (nemá isTrusted) projdou: ta patří prstu, který na kartu opravdu sáhl.
 */
function zahodClickPoPodrzeni(): void {
  const zahod = (e: Event) => {
    if (!e.isTrusted) return;
    e.stopPropagation();
    e.preventDefault();
  };
  const konec = () => {
    document.removeEventListener('click', zahod, true);
    document.removeEventListener('pointerdown', konec, true);
    document.removeEventListener('keydown', konec, true);
  };
  document.addEventListener('click', zahod, true);
  document.addEventListener('pointerdown', konec, true);
  document.addEventListener('keydown', konec, true);
}

/** Krátký a dlouhý stisk na jednom tlačítku. Dlouhý vyvolá i pravé tlačítko myši. */
export function usePodrzeni(kratky: () => void, dlouhy: () => void) {
  const r = useRef<{ casovac?: ReturnType<typeof setTimeout>; bylDlouhy: boolean }>({ bylDlouhy: false }).current;
  const spust = () => {
    clearTimeout(r.casovac);
    if (r.bylDlouhy) return;
    r.bylDlouhy = true;
    zahodClickPoPodrzeni();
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
    onKeyDown: () => {
      r.bylDlouhy = false;
    },
    onContextMenu: (e: Event) => {
      e.preventDefault();
      spust();
    },
    onClick: () => {
      pust();
      // Po jednom podržení může přijít clicků víc (každý prst zvlášť), příznak proto ruší až nový stisk.
      if (!r.bylDlouhy) kratky();
    },
  };
}
