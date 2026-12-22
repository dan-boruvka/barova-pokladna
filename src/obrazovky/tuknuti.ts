// Prohlížeč pošle z dotyku událost click jen tehdy, když je na obrazovce jediný prst a skoro se nehne.
// Při rychlém ťukání se prsty překryjí nebo ujedou a ťuknutí by se ztratilo. Na pokladně (`.rychle`)
// proto každý prst ťuká sám za sebe hned při zvednutí.

/** O kolik smí prst při zvednutí přesáhnout tlačítko. */
const PRESAH = 20;
/** V seznamu, který se posouvá (`data-posuv`), je delší pohyb posunutí, ne ťuknutí. */
const POSUN = 10;

interface Dotyk {
  tlacitko: HTMLButtonElement;
  x: number;
  y: number;
  posuv: boolean;
}

export function zapniRychleTukani(): void {
  const dotyky = new Map<number, Dotyk>();
  const pust = (id: number) => {
    const d = dotyky.get(id);
    dotyky.delete(id);
    if (d && ![...dotyky.values()].some((x) => x.tlacitko === d.tlacitko)) d.tlacitko.removeAttribute('data-stisk');
    return d;
  };

  document.addEventListener(
    'touchstart',
    (e) => {
      // Když tlačítko zmizí pod prstem, jeho konec dotyku sem nedojde.
      const naObrazovce = new Set([...e.touches].map((t) => t.identifier));
      for (const id of [...dotyky.keys()]) if (!naObrazovce.has(id)) pust(id);
      for (const t of e.changedTouches) {
        const tlacitko = (t.target as Element).closest<HTMLButtonElement>('.rychle button');
        if (!tlacitko) continue;
        const posuv = !tlacitko.closest('.klavesnice') && tlacitko.closest('[data-posuv]') !== null;
        dotyky.set(t.identifier, { tlacitko, x: t.clientX, y: t.clientY, posuv });
        tlacitko.setAttribute('data-stisk', '');
      }
    },
    { passive: true },
  );

  document.addEventListener(
    'touchend',
    (e) => {
      for (const t of e.changedTouches) {
        const d = pust(t.identifier);
        if (!d) continue;
        if (e.cancelable) e.preventDefault(); // jinak by prohlížeč poslal ještě vlastní click
        else if (d.posuv) continue; // nezrušitelný konec dotyku = prohlížeč právě posouvá seznam
        const r = d.tlacitko.getBoundingClientRect();
        const trefil = d.posuv
          ? Math.hypot(t.clientX - d.x, t.clientY - d.y) <= POSUN
          : t.clientX >= r.left - PRESAH && t.clientX <= r.right + PRESAH && t.clientY >= r.top - PRESAH && t.clientY <= r.bottom + PRESAH;
        if (!trefil) continue;
        if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur(); // schová klávesnici tabletu
        d.tlacitko.click();
      }
    },
    { passive: false },
  );

  document.addEventListener('touchcancel', (e) => {
    for (const t of e.changedTouches) pust(t.identifier);
  });
}
