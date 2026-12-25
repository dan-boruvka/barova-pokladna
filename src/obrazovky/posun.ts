// iPad při psaní posune celé okno, aby bylo pole vidět nad klávesnicí, a po jejím schování ho někdy
// nevrátí: nahoře chybí lišta, dole zůstane pruh. Stránka se jako celek nikdy neposouvá (posouvají se
// jen seznamy uvnitř), takže každý posun okna bez klávesnice je zbytek po psaní.

/** Klávesnice se schovává postupně a při přechodu z pole do pole je chvíli bez vybraného pole. */
const USTALENI_MS = 100;

export function hlidejPosun(okno: Window = window): void {
  const vyrez = okno.visualViewport;
  if (!vyrez) return;
  let casovac: ReturnType<typeof setTimeout> | undefined;

  const vrat = () => {
    if (vyrez.scale > 1.01) return; // zvětšeno prsty, posun je záměr
    // Klávesnice jde schovat i tak, že pole zůstane vybrané; pozná se podle výšky výřezu.
    const klavesnice = vyrez.height < okno.innerHeight - 1;
    if (klavesnice && okno.document.activeElement?.tagName === 'INPUT') return;
    if (okno.scrollY > 0 || vyrez.offsetTop > 0) okno.scrollTo(0, 0);
  };
  const naplanuj = () => {
    clearTimeout(casovac);
    casovac = setTimeout(vrat, USTALENI_MS);
  };

  okno.document.addEventListener('focusout', naplanuj);
  vyrez.addEventListener('resize', naplanuj);
  vyrez.addEventListener('scroll', naplanuj);
}
