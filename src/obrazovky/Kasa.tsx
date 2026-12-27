import { PALETA } from '../logika/barvy';
import { had } from '../logika/evidence';
import { kc } from '../logika/format';
import { MIMO_CENIK } from '../logika/objednavka';
import { nakresliQr, textPlatby } from '../logika/qr';
import { rozlozDlazdice, rozlozSeznam, rozlozTelefon } from '../logika/rozlozeni';
import { serazene } from '../logika/sortiment';
import type { Pokladna } from '../stav/pokladna';
import { PlochaDlazdic } from './Dlazdice';
import { Ikona } from './Ikony';
import { KartaPrekryv } from './Karta';
import { Klavesnice } from './Klavesnice';
import { useKlavesy } from './klavesy';
import { usePodrzeni } from './podrzeni';

const VYSKA_DISPLEJE = 88;
const VYSKA_LISTY = 56;
const PANEL_NA_VYSKU = 330;

export interface Miry {
  W: number;
  H: number;
  tvar: 'sirka' | 'vyska' | 'telefon';
  /** Nízký displej (telefon na šířku, malý telefon). */
  nizky: boolean;
  mezera: number;
  okraj: number;
  /** Výška pruhu pro zákazníka; 0 = není. */
  displej: number;
  panel: number;
  had: number;
  /** Plocha pro dlaždice, placení a karty, i s okraji. */
  zona: number;
  tesne: boolean;
}

export function miry(W: number, H: number, chceDisplej: boolean, markovani: boolean): Miry {
  const tvar = W < 600 ? 'telefon' : W > H ? 'sirka' : 'vyska';
  const nizky = tvar === 'sirka' ? H < 480 : tvar === 'telefon' && H < 640;
  const displej = chceDisplej && tvar !== 'telefon' && !nizky ? VYSKA_DISPLEJE : 0;
  const vyskaHada = nizky && !markovani ? 0 : nizky || tvar === 'telefon' ? 60 : 80;
  const zona = tvar === 'sirka' ? H - displej - vyskaHada : tvar === 'vyska' ? H - displej - vyskaHada - PANEL_NA_VYSKU : H - vyskaHada - (markovani ? (nizky ? 286 : 346) : 96);
  return {
    W, H, tvar, nizky, displej, zona,
    mezera: tvar === 'telefon' ? 8 : 10,
    okraj: tvar === 'telefon' ? 10 : 14,
    panel: nizky ? 300 : 348,
    had: vyskaHada,
    tesne: nizky || (tvar !== 'telefon' && zona < 460) || (tvar === 'sirka' && W < 1100),
  };
}

/** Kolik položek se v pohodlné velikosti vejde; administrace podle toho varuje u oblíbených. */
export function mistNaDlazdice(p: Pokladna, W: number, H: number): number {
  return rozlozeni(p, miry(W, H, p.stav.zakaznickyDisplej, true), 0).mist;
}

function rozlozeni(p: Pokladna, m: Miry, listy: number) {
  const { obraz } = p;
  const polozky = serazene(p.stav.sortiment, p.oblibene);
  const plna = { sirka: (m.tvar === 'sirka' ? m.W - m.panel : m.W) - 2 * m.okraj, vyskaBezList: m.zona - 2 * m.okraj, mezera: m.mezera };
  const plocha = { ...plna, vyska: plna.vyskaBezList - listy };
  if (m.tvar !== 'telefon') return rozlozDlazdice(polozky, p.oblibene, plocha, obraz.vybranaSkupina);
  if (!obraz.dalsiPolozky) return rozlozTelefon(polozky, p.oblibene, p.prehled.kusy, plocha);
  // Seznam zabere i místo po řádcích objednávky, které se v něm neukazují.
  return rozlozSeznam(polozky, { ...plocha, vyska: plocha.vyska + (m.nizky ? 122 : 182) - VYSKA_LISTY - m.mezera }, obraz.vybranaSkupina);
}

function ZakaznickyDisplej({ p }: { p: Pokladna }) {
  const { rezim, objednavka, posledniKlic } = p.obraz;
  const plati = rezim !== 'markovani';
  const posledni = objednavka.find((x) => x.klic === posledniKlic) ?? objednavka[objednavka.length - 1];
  const napoveda = rezim === 'placeni' && p.qrJde ? 'Ťukněte pro platbu QR' : posledni && !plati ? 'Součet' : '';
  return (
    <button
      class="plochy"
      onClick={() => p.zaplatQr()}
      aria-label={'Displej pro zákazníka' + (p.qrJde ? ', ťuknutím platba QR' : '')}
      style={{ gridArea: '1 / 1 / 2 / -1', pointerEvents: p.qrJde ? undefined : 'none', transform: 'rotate(180deg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, padding: '0 32px', background: plati ? '#0B7A3E' : '#fff', color: plati ? '#fff' : '#5A6672', borderTop: '2px solid #C5CDD5', textAlign: 'left' }}
    >
      <span style={{ fontSize: 34, fontWeight: 600 }}>{plati ? 'K zaplacení' : posledni ? `${posledni.popis} ${kc(posledni.cena)}` : 'Dobrý den'}</span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <span style={{ fontSize: 22, fontWeight: 500 }}>{napoveda}</span>
        <span style={{ fontSize: 52, fontWeight: 700 }}>{posledni ? kc(p.soucet) : ''}</span>
      </span>
    </button>
  );
}

function Placeni({ p, m }: { p: Pokladna; m: Miry }) {
  const T = m.tvar === 'telefon';
  const dal = Number(p.obraz.dal || 0);
  const rozdil = dal - p.soucet;
  const okraj = T || m.tesne ? 12 : 20;
  const bily = { background: '#fff', borderRadius: 12, padding: okraj };
  const vratit = rozdil > 0;
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: T ? 'column' : 'row', gap: m.mezera }}>
      <div style={{ flex: T ? 'none' : m.tesne ? '1.4 1 0' : '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', gap: m.mezera }}>
        <div style={{ ...bily, background: 'var(--zelena)', color: '#fff', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 600 }}>K zaplacení</div>
            <div style={{ fontSize: m.nizky ? 36 : T || m.tesne || p.soucet >= 1000 ? 48 : 68, fontWeight: 700, lineHeight: 1 }}>{kc(p.soucet)}</div>
          </div>
          {p.qrJde && (
            <button class="tl bily" onClick={() => p.zaplatQr()} style={{ flex: 'none', padding: '0 20px' }}>
              Platba QR
            </button>
          )}
        </div>
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: T ? 'row' : 'column', gap: m.mezera }}>
          <div style={{ ...bily, flex: T ? 1 : 'none' }}>
            <div style={{ fontSize: 20, fontWeight: 600, color: 'var(--seda)' }}>Zákazník dal</div>
            <div style={{ fontSize: m.nizky ? 28 : T || m.tesne ? 36 : 48, fontWeight: 700, lineHeight: 1.1 }}>{dal ? kc(dal) : '–'}</div>
          </div>
          <div style={{ ...bily, flex: 1, background: vratit ? 'var(--tma)' : '#fff', color: vratit ? '#fff' : undefined, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ fontSize: 26, fontWeight: 600 }}>{dal > 0 && rozdil < 0 ? 'Chybí' : 'Vrátit'}</div>
            <div style={{ fontSize: T ? (m.nizky ? 36 : 48) : m.tesne ? (m.zona < 460 ? 56 : 72) : 92, fontWeight: 700, lineHeight: 1 }}>{dal ? kc(Math.abs(rozdil)) : '–'}</div>
          </div>
        </div>
      </div>
      <div style={{ flex: T ? '1 1 0' : '1.1 1 0', minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column', gap: m.mezera }}>
        <div class="klavesnice" style={{ flex: 2 }}>
          {[100, 200, 500, 1000, 2000].map((n) => (
            <button key={n} onClick={() => p.bankovka(n)} style={{ backgroundColor: '#CBD5DF', fontSize: m.nizky ? 20 : 26, fontWeight: 700 }}>
              {n}
            </button>
          ))}
          <button onClick={() => p.presne()} style={{ backgroundColor: '#CBD5DF', fontSize: m.nizky ? 20 : 26, fontWeight: 700 }}>
            Přesně
          </button>
        </div>
        <Klavesnice style={{ flex: 5 }} stisk={(k) => p.cislice(k)} pismo={m.nizky ? 26 : 34} podklad="#fff" />
      </div>
    </div>
  );
}

function PlatbaQr({ p, m }: { p: Pokladna; m: Miry }) {
  const text = textPlatby(p.stav.ucet, p.soucet);
  if (!text) return null;
  const { velikost, cesta } = nakresliQr(text);
  const T = m.tvar === 'telefon';
  const S = m.tvar === 'sirka';
  const vRade = S || (m.tvar === 'vyska' && m.tesne);
  const misto = m.zona - 2 * m.okraj;
  const strana = Math.max(140, S ? Math.min(420, misto - 48, m.W - m.panel - 2 * m.okraj - 88 - (m.tesne ? 210 : 290)) : Math.min(T ? 300 : 400, misto - (vRade ? 48 : 230)));
  return (
    // Na tabletu je kód otočený k zákazníkovi přes pult.
    <div style={{ flex: 1, minHeight: 0, transform: T ? undefined : 'rotate(180deg)', background: '#fff', borderRadius: 12, display: 'flex', flexDirection: vRade ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: 40, padding: 24 }}>
      <svg width={strana} height={strana} viewBox={`-4 -4 ${velikost + 8} ${velikost + 8}`} role="img" aria-label="QR kód k platbě" shape-rendering="crispEdges" style={{ flex: 'none' }}>
        <path d={cesta} fill="#16202B" />
      </svg>
      <div style={{ textAlign: vRade ? 'left' : 'center' }}>
        <div style={{ fontSize: m.tesne && !T ? 22 : 32, fontWeight: 600 }}>Naskenujte a zaplaťte</div>
        <div style={{ fontSize: m.tesne && !T ? 56 : 88, fontWeight: 700, lineHeight: 1.1, color: 'var(--zelena)' }}>{kc(p.soucet)}</div>
      </div>
    </div>
  );
}

function Panel({ p, m }: { p: Pokladna; m: Miry }) {
  const { rezim, objednavka, posledniVratit, dalsiPolozky, dal, odemceno } = p.obraz;
  const markovani = rezim === 'markovani';
  const T = m.tvar === 'telefon';
  const V = m.tvar === 'vyska';
  const prazdna = objednavka.length === 0;
  const chybi = rezim === 'placeni' && Number(dal || 0) > 0 && Number(dal) < p.soucet;
  const nejde = (prazdna && !odemceno) || chybi;
  const administrace = usePodrzeni(
    () => p.otevriAdministraci(),
    () => p.otevriKasu(),
  );
  return (
    <div style={{ gridArea: m.tvar === 'sirka' ? '2 / 2 / 4 / 3' : '3 / 1 / 4 / 2', minWidth: 0, minHeight: 0, background: '#fff', padding: m.okraj, display: 'flex', flexDirection: V ? 'row' : 'column', gap: V ? 24 : 10 }}>
      {!(T && (!markovani || dalsiPolozky)) && (
        <div style={{ flex: '1 1 0', minWidth: 0, minHeight: T ? (m.nizky ? 112 : 172) : 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 48 }}>
            <h1 style={{ fontSize: 22, marginRight: 'auto' }}>Objednávka</h1>
            <button class="plochy" onClick={() => p.otevriDotazNapovedy()} aria-label="Nápověda" style={{ flex: 'none', width: 48, height: 48, borderRadius: 24, background: 'var(--klavesa)', color: 'var(--seda)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
              <Ikona jaka="otaznik" velikost={30} tloustka={2.8} />
            </button>
            {prazdna && (
              <button {...administrace} class="plochy" style={{ minHeight: 48, padding: '0 12px', borderRadius: 10, background: '#fff', color: 'var(--seda)', fontSize: 18, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Ikona jaka="zamek" velikost={18} tloustka={2.6} />
                Administrace
              </button>
            )}
          </div>
          <div data-posuv style={{ flex: 1, minHeight: 0, overflowY: 'auto', scrollbarWidth: 'none', display: 'flex', flexDirection: 'column' }}>
            {objednavka.map((r) => (
              <button key={r.klic} class="radek plochy" onClick={() => p.uber(r.klic)} aria-label={'Ubrat 1× ' + r.popis}>
                <b style={{ flex: 'none', width: 40 }}>{r.kusu}×</b>
                <span style={{ flex: 1, minWidth: 0 }}>{r.popis}</span>
                <span style={{ flex: 'none' }}>{r.cena * r.kusu}</span>
                <i>
                  <Ikona jaka="minus" velikost={22} tloustka={3.4} />
                </i>
              </button>
            ))}
            {prazdna && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4, color: 'var(--seda)', fontSize: 22, fontWeight: 500 }}>
                {posledniVratit === null ? (
                  'Ťukni na první položku.'
                ) : (
                  <>
                    Poslední zákazník: vrátit
                    <b style={{ fontSize: 36, color: 'var(--tma)' }}>{kc(posledniVratit)}</b>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
      <div style={{ flex: V ? '0 0 380px' : 'none', minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: m.mezera }}>
        {(markovani || (rezim === 'qr' && !T)) && (
          <div style={{ flex: V ? 1 : 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: `6px ${markovani ? 0 : 14}px`, borderRadius: 12, background: markovani ? '#fff' : 'var(--zelena)', color: markovani ? undefined : '#fff' }}>
            <span style={{ fontSize: 24, fontWeight: 600 }}>{markovani ? 'Součet' : 'K zaplacení'}</span>
            <span style={{ fontSize: V ? 72 : T ? 44 : 56, fontWeight: 700, lineHeight: 1.1 }}>{kc(p.soucet)}</span>
          </div>
        )}
        <div style={{ flex: 'none', display: 'flex', gap: 8, height: T || m.nizky ? 76 : 112 }}>
          <button
            onClick={() => (markovani ? p.zpet() : rezim === 'qr' ? p.zpetNaHotovost() : p.upravitObjednavku())}
            style={{ flex: '0 0 104px', borderRadius: 12, backgroundColor: 'var(--klavesa)', fontSize: 24, fontWeight: 700, padding: '0 4px', opacity: prazdna ? 0.7 : 1 }}
          >
            {markovani ? 'Zpět' : rezim === 'qr' ? 'Hotovost' : 'Upravit'}
          </button>
          <HlavniTlacitko key={markovani ? 'celkem' : 'zaplaceno'} p={p} nejde={nejde} pismo={m.nizky && m.tvar === 'sirka' ? 28 : 36} />
        </div>
      </div>
    </div>
  );
}

let celkemV = 0;
/** Dvojité ťuknutí na Celkem nesmí rovnou zaplatit. */
const zaplat = (p: Pokladna) => {
  if (Date.now() - celkemV > 500) p.zaplaceno();
};
function HlavniTlacitko({ p, nejde, pismo }: { p: Pokladna; nejde: boolean; pismo: number }) {
  const { rezim } = p.obraz;
  const tuk = () => {
    if (rezim === 'markovani') {
      celkemV = Date.now();
      p.celkem();
    } else zaplat(p);
  };
  return (
    <button class={nejde ? 'plochy' : ''} onClick={tuk} style={{ flex: 1, borderRadius: 12, backgroundColor: nejde ? '#D5DCE3' : '#16202B', color: nejde ? 'var(--seda)' : '#fff', fontSize: pismo, fontWeight: 700, padding: '0 8px' }}>
      {rezim === 'markovani' ? 'Celkem' : rezim === 'qr' ? 'Zaplaceno QR' : 'Zaplaceno'}
    </button>
  );
}

function Had({ p, m }: { p: Pokladna; m: Miry }) {
  const zakaznici = had(p.prodejeAkce);
  const barva = (id: string) => (id === MIMO_CENIK ? 'var(--seda)' : PALETA[p.stav.sortiment.skupiny.find((g) => g.id === id)?.barva ?? 0].podklad);
  return (
    <div class="had" data-posuv style={{ gridArea: m.tvar === 'sirka' ? '3 / 1 / 4 / 2' : '4 / 1 / 5 / 2', padding: `0 ${m.okraj}px` }}>
      {zakaznici.length === 0 && <span style={{ marginRight: 'auto', fontSize: 20, fontWeight: 500, color: '#3D4854' }}>Zaplacené položky se objeví tady, ťuknutím je opravíš.</span>}
      {zakaznici.map((z) => (
        <div key={z.zakaznik} class="zakaznik" style={{ height: m.had - (m.tvar === 'telefon' ? 12 : 20) }}>
          {z.polozky.map((x) => (
            <button key={x.prodeje[0].id} class="plochy" onClick={() => p.otevriHada(x.prodeje[x.prodeje.length - 1].id)} style={{ borderBottom: `5px solid ${barva(x.skupina)}` }}>
              {(x.prodeje.length > 1 ? x.prodeje.length + '× ' : '') + x.popis}
            </button>
          ))}
          <button class="plochy soucet" onClick={() => p.otevriObjednavkuHada(z.zakaznik)} aria-label={`Objednávka za ${kc(z.soucet)}: zrušit celou`}>
            {kc(z.soucet)}
          </button>
        </div>
      ))}
    </div>
  );
}

/** Prázdný tablet: bez sortimentu a PINu není co prodávat. */
function Zacatek({ p }: { p: Pokladna }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, textAlign: 'center' }}>
      <div style={{ fontSize: 36, fontWeight: 700 }}>Připrav akci</div>
      <div class="text" style={{ maxWidth: 480 }}>
        V administraci nastav PIN a uprav sortiment, nebo načti loňský ze souboru.
      </div>
      <button class="tl tmavy" onClick={() => p.otevriAdministraci()} style={{ minHeight: 72, fontSize: 26 }}>
        Otevřít administraci
      </button>
    </div>
  );
}

export function Kasa({ p, W, H }: { p: Pokladna; W: number; H: number }) {
  const { obraz, stav } = p;
  useKlavesy(p, () => zaplat(p));
  const markovani = obraz.rezim === 'markovani';
  const m = miry(W, H, stav.zakaznickyDisplej, markovani);
  const listy = [
    obraz.chybaUlozeni && (
      <button key="chyba" class="lista plochy" aria-live="assertive" onClick={() => p.zkusUlozit()} style={{ background: 'var(--cervena)', color: '#fff' }}>
        Prodeje se neukládají! Neodcházej z pokladny.<small>Zkusit znovu</small>
      </button>
    ),
    obraz.odemceno && (
      <button key="odemceno" class="lista plochy" onClick={() => p.zamkni()} style={{ background: '#3D4854', color: '#fff' }}>
        Odemčeno, zamkne se za {obraz.zbyva} s<small>Zamknout</small>
      </button>
    ),
    stav.akce.uzavrena && (
      <button key="uzavrena" class="lista plochy" onClick={() => p.sPinem({ co: 'pripsat' })} style={{ background: 'var(--varovani)' }}>
        Akce je uzavřená, prodeje se nezapisují<small>Připsat k akci: PIN</small>
      </button>
    ),
  ].filter(Boolean);
  const displej = `${m.displej}px`;
  const S = m.tvar === 'sirka';
  return (
    <div
      class="rychle"
      style={{
        height: '100%',
        overflow: 'hidden',
        display: 'grid',
        gridTemplateColumns: S ? `minmax(0, 1fr) ${m.panel}px` : 'minmax(0, 1fr)',
        gridTemplateRows: S ? `${displej} minmax(0, 1fr) ${m.had}px` : m.tvar === 'vyska' ? `${displej} minmax(0, 1fr) ${PANEL_NA_VYSKU}px ${m.had}px` : `0px minmax(0, 1fr) auto ${m.had}px`,
      }}
    >
      {m.displej > 0 && <ZakaznickyDisplej p={p} />}
      <div style={{ gridArea: '2 / 1 / 3 / 2', minWidth: 0, minHeight: 0, padding: m.okraj, display: 'flex', flexDirection: 'column', gap: m.mezera, background: obraz.odemceno ? 'var(--tma)' : 'var(--svetla)' }}>
        {listy}
        {markovani &&
          (p.pripravena ? (
            <>
              <PlochaDlazdic p={p} r={rozlozeni(p, m, listy.length * (VYSKA_LISTY + m.mezera))} mezera={m.mezera} />
              {m.tvar === 'telefon' && obraz.dalsiPolozky && (
                <button class="tl bily" onClick={() => p.ukazDalsi(false)} style={{ position: 'relative', flex: 'none', minHeight: VYSKA_LISTY }}>
                  Jen nejčastější
                </button>
              )}
            </>
          ) : (
            <Zacatek p={p} />
          ))}
        {obraz.rezim === 'placeni' && <Placeni p={p} m={m} />}
        {obraz.rezim === 'qr' && <PlatbaQr p={p} m={m} />}
      </div>
      <Panel p={p} m={m} />
      {m.had > 0 && <Had p={p} m={m} />}
      {obraz.karta && <KartaPrekryv p={p} sirka={W} celkem={H} vyska={m.tvar === 'telefon' ? H : m.zona} okraj={m.okraj} oblast="2 / 1 / 3 / 2" telefon={m.tvar === 'telefon'} />}
      {obraz.hlaska && (
        <div class="hlaska" role="status" style={{ gridArea: '2 / 1 / 3 / 2' }}>
          {obraz.hlaska}
        </div>
      )}
    </div>
  );
}
