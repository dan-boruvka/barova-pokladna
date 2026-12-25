// iPad při psaní posune celé okno, aby bylo pole vidět nad klávesnicí, a po jejím schování ho někdy
// nevrátí: nahoře chybí lišta, dole zůstane pruh. Stránka se jako celek nikdy neposouvá (posouvají se
// jen seznamy uvnitř), takže každý posun okna bez klávesnice je zbytek po psaní.
// Známá chyba instalovaných aplikací na iPadu: https://bugs.webkit.org/show_bug.cgi?id=254861

/** iPad hlásí nové rozměry se zpožděním a po poslední změně už nemusí poslat žádnou událost, proto víc pokusů. */
const POKUSY_MS = [100, 400, 1000];
/** O tolik musí být výřez nižší než okno, aby to byla klávesnice a ne jen lišta nebo nepřesný rozměr. */
const KLAVESNICE_PX = 120;

/** `navigator.standalone` mají jen iPad a iPhone. */
export const jeApple = (okno: Window = window): boolean => 'standalone' in okno.navigator;

/** Donutí iPad znovu spočítat stránku. Proběhne naráz, takže neblikne; posuny seznamů zůstanou. */
export function prekresliStranku(): void {
  const app = document.getElementById('app')!;
  const html = document.documentElement;
  const posunute = [...app.querySelectorAll('*')].filter((e) => e.scrollTop > 0 || e.scrollLeft > 0).map((e) => [e, e.scrollTop, e.scrollLeft] as const);
  app.style.display = 'none';
  void html.offsetHeight;
  app.style.display = '';
  for (const [e, y, x] of posunute) {
    e.scrollTop = y;
    e.scrollLeft = x;
  }
  // Skok na začátek prohlížeč vynechá, když si myslí, že tam už je. Proto napřed o kousek dolů.
  html.style.height = 'calc(100% + 2px)';
  window.scrollTo(0, 1);
  window.scrollTo(0, 0);
  html.style.height = '';
}

const VIEWPORT = 'width=device-width, initial-scale=1, maximum-scale=';

/** iPad po otočení nechá stránku přiblíženou a pravý okraj uřízne. Změna hranice ho donutí zvětšení přepočítat. */
export function zrusZvetseni(): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name=viewport]')!;
  meta.content = VIEWPORT + '1.01';
  requestAnimationFrame(() => (meta.content = VIEWPORT + '1'));
}

export function hlidejPosun(okno: Window = window, prekresli: () => void = prekresliStranku, zmensi: () => void = zrusZvetseni): void {
  const vyrez = okno.visualViewport;
  if (!vyrez) return;
  const apple = jeApple(okno);
  let casovace: ReturnType<typeof setTimeout>[] = [];
  let kPrekresleni = false;
  let otoceno = false;
  let psaloSe = false;
  if (apple) zmensi();

  const vrat = (pokus: number) => {
    const posledni = pokus === POKUSY_MS.length - 1;
    const pole = okno.document.activeElement as HTMLElement | null;
    const vPoli = pole?.tagName === 'INPUT';
    if (vyrez.scale > 1.01) {
      if (otoceno) zmensi();
      return; // zvětšeno prsty, posun je záměr; po zmenšení přijde událost výřezu a kontrola se zopakuje
    }
    if (posledni) otoceno = false;
    if (vPoli && vyrez.height < okno.innerHeight - KLAVESNICE_PX) {
      psaloSe = true;
      return;
    }
    if (okno.scrollY > 0 || vyrez.offsetTop > 0) okno.scrollTo(0, 0);
    // iPad po schování klávesnice nechá pole vybrané. Opuštění pole (focusout) spustí překreslení.
    // Až od druhého pokusu, ať se klávesnice, která jen problikne, nebere jako schovaná.
    if (apple && psaloSe && pokus > 0) {
      psaloSe = false;
      if (vPoli) return pole!.blur();
    }
    if (!kPrekresleni || vPoli) return; // překreslení by poli vzalo kurzor
    prekresli();
    if (posledni) kPrekresleni = false;
  };
  const naplanuj = (proc: string) => {
    casovace.forEach(clearTimeout);
    casovace = POKUSY_MS.map((ms, i) =>
      setTimeout(() => {
        if (apple) zapisMereni(`${proc} +${ms}`);
        vrat(i);
        if (apple) zapisMereni('  po opravě');
      }, ms),
    );
  };

  okno.document.addEventListener('focusin', () => naplanuj('pole'));
  okno.document.addEventListener('focusout', () => {
    kPrekresleni = apple;
    naplanuj('konec psaní');
  });
  okno.addEventListener('orientationchange', () => {
    kPrekresleni = otoceno = apple;
    naplanuj('otočení');
  });
  vyrez.addEventListener('resize', () => naplanuj('výřez'));
  vyrez.addEventListener('scroll', () => naplanuj('posun'));
}

// DOČASNÉ: výpis pro iPad v administraci u verze pokladny. Až bude chyba opravená, smazat i s `MereniOkna`.
export const mereni: string[] = [];

export function zmerOkno(): string {
  const v = window.visualViewport!;
  const r = document.getElementById('app')?.getBoundingClientRect();
  const n = Math.round;
  return [
    `okno ${window.innerWidth}×${window.innerHeight} posun ${n(window.scrollY)}`,
    `výřez ${n(v.width)}×${n(v.height)} posun ${n(v.offsetTop)}/${n(v.pageTop)} zvětšení ${v.scale.toFixed(2)}`,
    `stránka ${document.documentElement.clientWidth}×${document.documentElement.clientHeight}`,
    r ? `pokladna ${n(r.width)}×${n(r.height)} od ${n(r.top)}` : '',
    `displej ${screen.width}×${screen.height} ${matchMedia('(orientation: portrait)').matches ? 'výška' : 'šířka'}`,
    document.activeElement?.tagName === 'INPUT' ? 'v poli' : '',
  ].filter(Boolean).join(' | ');
}

function zapisMereni(proc: string): void {
  if (typeof document === 'undefined') return;
  mereni.push(`${new Date().toLocaleTimeString('cs-CZ')} ${proc}: ${zmerOkno()}`);
  mereni.splice(0, mereni.length - 24);
}
