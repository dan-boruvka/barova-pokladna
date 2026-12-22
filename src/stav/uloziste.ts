// Data pokladny v IndexedDB: sklad „stav“ (jeden záznam) a sklad „prodeje“ (jeden záznam na kus).
import type { Prodej, Stav } from '../logika/typy';

const hotovo = <T>(r: IDBRequest<T>): Promise<T> =>
  new Promise((ok, chyba) => {
    r.onsuccess = () => ok(r.result);
    r.onerror = () => chyba(r.error);
  });

export interface Zmena {
  stav: Stav;
  /** Nové a změněné prodeje. */
  prodeje?: Prodej[];
  /** Id prodejů ke smazání (mazání loňské akce). */
  smazane?: string[];
}

export class Uloziste {
  private constructor(private db: IDBDatabase) {}

  static async otevri(jmeno: string): Promise<Uloziste> {
    const r = indexedDB.open(jmeno, 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('stav');
      r.result.createObjectStore('prodeje', { keyPath: 'id' });
    };
    return new Uloziste(await hotovo(r));
  }

  async nacti(): Promise<{ stav: Stav | undefined; prodeje: Prodej[] }> {
    const t = this.db.transaction(['stav', 'prodeje'], 'readonly');
    const [stav, prodeje] = await Promise.all([
      hotovo<Stav | undefined>(t.objectStore('stav').get('stav')),
      hotovo<Prodej[]>(t.objectStore('prodeje').getAll()),
    ]);
    return { stav, prodeje };
  }

  /** Všechno v jedné transakci: buď se uloží celé, nebo nic. */
  uloz(z: Zmena): Promise<void> {
    return new Promise((ok, chyba) => {
      const t = this.db.transaction(['stav', 'prodeje'], 'readwrite', { durability: 'strict' });
      t.oncomplete = () => ok();
      t.onabort = () => chyba(t.error);
      t.onerror = () => chyba(t.error);
      t.objectStore('stav').put(z.stav, 'stav');
      const p = t.objectStore('prodeje');
      z.prodeje?.forEach((x) => p.put(x));
      z.smazane?.forEach((id) => p.delete(id));
    });
  }

  zavri(): void {
    this.db.close();
  }
}
