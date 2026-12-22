// Provoz bez internetu a aktualizace. Stránka stáhne celou verzi do vlastní cache a teprve pak ji
// označí za aktivní; service worker (public/sw.js) vydává jen aktivní verzi.

const UKAZATEL = 'bar-pokladna-aktivni';
const PREDPONA = 'bar-pokladna-verze-';

interface Verze {
  verze: string;
  /** Cesta → otisk SHA-256. */
  soubory: Record<string, string>;
}

export type StavOffline = 'nejde' | 'stahuje' | 'pripraveno' | 'chyba';

const naServeru = async (): Promise<Verze> => {
  const o = await fetch('./verze.json', { cache: 'no-store' });
  if (!o.ok) throw new Error('Seznam souborů nejde stáhnout.');
  return o.json();
};

async function aktivni(): Promise<string | null> {
  const z = await (await caches.open(UKAZATEL)).match('aktivni');
  const jmeno = z && (await z.text());
  return jmeno && (await caches.has(jmeno)) ? jmeno : null;
}

async function otisk(data: ArrayBuffer): Promise<string> {
  const o = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(o)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Stáhne celou verzi a zkontroluje ji; dokud nesedí každý soubor, zůstává v platnosti ta dosavadní. */
async function stahni(v: Verze): Promise<void> {
  const jmeno = PREDPONA + v.verze;
  const cache = await caches.open(jmeno);
  try {
    await Promise.all(
      Object.entries(v.soubory).map(async ([cesta, ocekavany]) => {
        const o = await fetch(cesta, { cache: 'reload' });
        if (!o.ok || (await otisk(await o.clone().arrayBuffer())) !== ocekavany) throw new Error(`Soubor ${cesta} se nestáhl správně.`);
        await cache.put(cesta, o);
      }),
    );
  } catch (e) {
    if ((await aktivni()) !== jmeno) await caches.delete(jmeno);
    throw e;
  }
  await (await caches.open(UKAZATEL)).put('aktivni', new Response(jmeno));
  for (const c of await caches.keys()) if (c.startsWith(PREDPONA) && c !== jmeno) await caches.delete(c);
}

/** Zařídí, aby pokladna šla spustit bez internetu. Hotovou verzi nikdy sama nevymění. */
export async function pripravOffline(hlas: (s: StavOffline) => void): Promise<void> {
  if (!('serviceWorker' in navigator) || !('caches' in window)) return hlas('nejde');
  try {
    await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
    await navigator.serviceWorker.ready;
    if (!(await aktivni())) {
      hlas('stahuje');
      await stahni(await naServeru());
    }
    hlas('pripraveno');
  } catch {
    hlas((await aktivni().catch(() => null)) ? 'pripraveno' : 'chyba');
  }
}

/** Je na webu jiná verze než v tabletu? Bez internetu prostě ne. */
export async function jeNovaVerze(): Promise<boolean> {
  try {
    const a = await aktivni();
    return a !== null && a !== PREDPONA + (await naServeru()).verze;
  } catch {
    return false;
  }
}

export async function aktualizuj(): Promise<void> {
  await stahni(await naServeru());
  location.reload();
}
