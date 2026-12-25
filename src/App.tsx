import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { vychoziStav } from './logika/akce';
import { Administrace } from './obrazovky/Administrace';
import { Cenik } from './obrazovky/Cenik';
import { Instalace, jeNainstalovana } from './obrazovky/Instalace';
import { Kasa } from './obrazovky/Kasa';
import { Napoveda } from './obrazovky/Napoveda';
import { nactiPismo } from './obrazovky/mereni';
import { pripravOffline, type StavOffline } from './stav/offline';
import { Pokladna } from './stav/pokladna';
import { Uloziste } from './stav/uloziste';
import { zkusebniStav } from './stav/zkouska';

const DATABAZE = { ostra: 'pokladna', zkouska: 'pokladna-zkouska' };
type Rezim = keyof typeof DATABAZE;

/** Dvě okna nad stejnými daty by si je přepisovala; druhé se nespustí. */
function zamkniOkno(jmeno: string): Promise<boolean> {
  if (!navigator.locks) return Promise.resolve(true);
  return new Promise((ok) => {
    void navigator.locks.request(jmeno, { ifAvailable: true }, (zamek) => {
      ok(zamek !== null);
      return zamek ? new Promise<void>(() => {}) : undefined;
    });
  });
}

async function otevri(rezim: Rezim): Promise<Pokladna> {
  if (!(await zamkniOkno(DATABAZE[rezim]))) throw new Error('Pokladna už běží v jiném okně. Tohle zavři.');
  await navigator.storage?.persist?.();
  const u = await Uloziste.otevri(DATABAZE[rezim]);
  const { stav, prodeje } = await u.nacti();
  return new Pokladna(stav ?? (rezim === 'zkouska' ? zkusebniStav() : vychoziStav()), prodeje, (z) => u.uloz(z));
}

const HLASKY_OFFLINE: Record<StavOffline, string> = {
  nejde: 'Tenhle prohlížeč neumí provoz bez internetu.',
  stahuje: 'Stahuje se, neodpojuj internet…',
  pripraveno: 'Připraveno, funguje bez internetu.',
  chyba: 'Pokladna není stažená celá. Připoj internet a otevři ji znovu.',
};

/** Úzký proužek o provozu bez internetu. Dobrá zpráva po chvíli zmizí, špatná zůstane. */
function ProuzekOffline() {
  const [stav, setStav] = useState<StavOffline | null>(null);
  useEffect(() => {
    let stahovalo = false;
    void pripravOffline((s) => {
      if (s === 'stahuje') stahovalo = true;
      // Při běžném dalším spuštění není co hlásit.
      if (s === 'pripraveno' && !stahovalo) return;
      setStav(s);
      if (s === 'pripraveno') setTimeout(() => setStav(null), 8000);
    });
  }, []);
  if (!stav) return null;
  const barva = { nejde: ['#A3241B', '#fff'], chyba: ['#A3241B', '#fff'], stahuje: ['#FCE9BF', '#16202B'], pripraveno: ['#0B7A3E', '#fff'] }[stav];
  return (
    <div class="netisknout" role="status" style={{ position: 'absolute', zIndex: 10, left: '50%', bottom: 90, transform: 'translateX(-50%)', width: 'max-content', maxWidth: '92%', padding: '10px 20px', borderRadius: 10, background: barva[0], color: barva[1], fontSize: 20, fontWeight: 600, textAlign: 'center', pointerEvents: 'none' }}>
      {HLASKY_OFFLINE[stav]}
    </div>
  );
}

function Obrazovka({ p }: { p: Pokladna }) {
  const plocha = useRef<HTMLDivElement>(null);
  const [rozmer, setRozmer] = useState({ W: 0, H: 0 });
  const [, prekresli] = useState(0);
  useEffect(() => p.odebirej(() => prekresli((n) => n + 1)), [p]);
  useEffect(() => void nactiPismo().then(() => prekresli((n) => n + 1), () => {}), []);
  const { pohled } = p.obraz;
  useLayoutEffect(() => {
    const el = plocha.current!;
    const zmer = () => {
      // Klávesnice tabletu při psaní plochu zmenší; rozložení se kvůli ní měnit nemá.
      if (document.activeElement instanceof HTMLInputElement && el.clientWidth === rozmer.W) return;
      setRozmer((r) => (r.W === el.clientWidth && r.H === el.clientHeight ? r : { W: el.clientWidth, H: el.clientHeight }));
    };
    // Změna, která přišla během psaní, se dožene po opuštění pole a při přechodu na jinou obrazovku.
    const poPsani = () => void requestAnimationFrame(zmer);
    zmer();
    const o = new ResizeObserver(zmer);
    o.observe(el);
    document.addEventListener('focusout', poPsani);
    return () => {
      o.disconnect();
      document.removeEventListener('focusout', poPsani);
    };
  }, [rozmer.W, pohled]);
  const { W, H } = rozmer;
  return (
    <div class="plocha" ref={plocha}>
      {W > 0 && (pohled === 'kasa' ? <Kasa p={p} W={W} H={H} /> : pohled === 'cenik' ? <Cenik p={p} W={W} /> : pohled === 'napoveda' ? <Napoveda p={p} W={W} /> : <Administrace p={p} W={W} H={H} />)}
    </div>
  );
}

export function App() {
  const [rezim, setRezim] = useState<Rezim | null>(jeNainstalovana() ? 'ostra' : null);
  const [p, setP] = useState<Pokladna | null>(null);
  const [chyba, setChyba] = useState('');
  useEffect(() => {
    if (rezim) otevri(rezim).then(setP, (e) => setChyba(e instanceof Error ? e.message : 'Pokladna nejde otevřít.'));
  }, [rezim]);
  if (chyba)
    return (
      <div style={{ margin: 'auto', padding: 24 }}>
        <div class="chyba" role="alert">{chyba}</div>
      </div>
    );
  return (
    <>
      {rezim === 'zkouska' && (
        <div class="netisknout" style={{ flex: 'none', padding: '6px 14px', background: '#5B3F8C', color: '#fff', fontSize: 18, fontWeight: 600 }}>
          Zkouška, PIN 1234. Na akci pokladnu nainstaluj a spusť z plochy.
        </div>
      )}
      {!rezim && (
        <div class="plocha">
          <Instalace zkusit={() => setRezim('zkouska')} />
        </div>
      )}
      {p && <Obrazovka p={p} />}
      {rezim === 'ostra' && p && <ProuzekOffline />}
    </>
  );
}
