import { useEffect, useState } from 'preact/hooks';

/** Nabídka instalace, kterou na Androidu a v Chromu posílá prohlížeč sám. */
interface NabidkaInstalace extends Event {
  prompt(): Promise<void>;
}
let nabidka: NabidkaInstalace | null = null;
const posluchaci = new Set<() => void>();
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  nabidka = e as NabidkaInstalace;
  posluchaci.forEach((f) => f());
});

export function jeNainstalovana(): boolean {
  return ['standalone', 'fullscreen'].some((r) => matchMedia(`(display-mode: ${r})`).matches) || (navigator as { standalone?: boolean }).standalone === true;
}

/** V prohlížeči pokladna neprodává: na iPadu má nainstalovaná aplikace jiné úložiště a data by se ztratila. */
export function Instalace({ zkusit }: { zkusit: () => void }) {
  const [, prekresli] = useState(0);
  useEffect(() => {
    const f = () => prekresli((n) => n + 1);
    posluchaci.add(f);
    return () => void posluchaci.delete(f);
  }, []);
  const android = /Android/.test(navigator.userAgent);
  const apple = /iPad|iPhone|Macintosh/.test(navigator.userAgent);
  return (
    <div style={{ height: '100%', overflowY: 'auto', background: '#fff' }}>
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '48px 24px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <h1 style={{ fontSize: 48 }}>Barová pokladna</h1>
        <div class="text">Pokladna se spouští z plochy tabletu. Nainstaluj ji, dokud jsi na internetu, potom už ho nepotřebuje.</div>
        {nabidka && (
          <button class="tl tmavy" onClick={() => void nabidka?.prompt()} style={{ minHeight: 88, fontSize: 32 }}>
            Nainstalovat
          </button>
        )}
        {!android && (
          <div>
            <h2 style={{ fontSize: 26 }}>iPad{apple ? '' : ' a iPhone'}</h2>
            <ol class="text">
              <li>Otevři tuhle stránku v Safari.</li>
              <li>Ťukni na Sdílet (čtverec se šipkou nahoru).</li>
              <li>Vyber Přidat na plochu a potvrď Přidat.</li>
            </ol>
          </div>
        )}
        {!apple && !nabidka && (
          <div>
            <h2 style={{ fontSize: 26 }}>Android</h2>
            <ol class="text">
              <li>Otevři tuhle stránku v Chromu.</li>
              <li>Ťukni na tři tečky vpravo nahoře.</li>
              <li>Vyber Přidat na plochu a Nainstalovat.</li>
            </ol>
          </div>
        )}
        <div class="varovani">Potom otevři pokladnu z plochy ještě jednou s internetem a počkej, až napíše „Připraveno, funguje bez internetu“.</div>
        <button class="tl" onClick={zkusit}>Jen vyzkoušet tady v prohlížeči</button>
      </div>
    </div>
  );
}
