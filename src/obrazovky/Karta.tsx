import type { ComponentChildren } from 'preact';
import { PALETA } from '../logika/barvy';
import { platne } from '../logika/evidence';
import { kc } from '../logika/format';
import { NAZEV_MIMO_CENIK, novyRadek } from '../logika/objednavka';
import { platnaCena } from '../logika/sortiment';
import { DOTAZ_NAPOVEDY_MS, type Pokladna, type ZaPinem } from '../stav/pokladna';
import { Ikona } from './Ikony';
import { Klavesnice } from './Klavesnice';

interface Volba {
  nazev: string;
  poznamka?: string;
  hlavni?: boolean;
  /** Kolik ms zbývá, než se volba stane sama. */
  odpocet?: number;
  vyska: number;
  tuk: () => void;
}

/** Co je na kartě: buď seznam voleb, nebo číselník, nebo výsledek opravy. */
function obsah(p: Pokladna): { titul: string; barva?: number; volby: Volba[] } {
  const k = p.obraz.karta!;
  const polozka = 'polozka' in k ? p.polozka(k.polozka) : k.typ === 'pin' && 'polozka' in k.pak ? p.polozka(k.pak.polozka) : undefined;
  const barva = polozka && p.stav.sortiment.skupiny.find((g) => g.id === polozka.skupina)?.barva;
  const volby: Volba[] = [];
  let titul = polozka?.nazev ?? '';
  switch (k.typ) {
    case 'nabidka': {
      if (!polozka) break;
      const pin = p.obraz.odemceno ? '' : 'PIN';
      const sPinem = (co: Extract<ZaPinem, { polozka: string }>['co'], nazev: string) => volby.push({ nazev, poznamka: pin, vyska: 68, tuk: () => p.sPinem({ co, polozka: polozka.id }) });
      if (!polozka.vyprodano) volby.push({ nazev: 'Přidat k objednávce', poznamka: kc(platnaCena(polozka)), hlavni: true, vyska: 88, tuk: () => p.markuj(polozka.id) });
      if (polozka.akcniCena !== undefined) sPinem('zrusAkcni', 'Zrušit akční cenu');
      else sPinem('akcni', 'Akční cena');
      sPinem('varianta', 'Přidat variantu');
      sPinem('oblibena', polozka.oblibena ? 'Zrušit oblíbenou' : 'Oblíbená');
      if (!polozka.vyprodano) sPinem('zdarma', 'Položka zdarma');
      sPinem('sklad', polozka.vyprodano ? 'Na skladě' : 'Vyprodáno');
      break;
    }
    case 'varianty':
      polozka?.varianty.forEach((v, i) => {
        const r = novyRadek(polozka, { varianta: v.id });
        volby.push({ nazev: r.popis, poznamka: (r.akcni ? 'akce ' : '') + kc(r.cena), hlavni: i === 0, vyska: 104, tuk: () => p.markuj(polozka.id, v.id) });
      });
      break;
    case 'pin':
      return { titul: 'Zadej PIN', volby };
    case 'castka':
      titul = { vyber: 'Beru z kasy', vklad: 'Přidávám do kasy', oprava: 'Nová cena', mimoCenik: NAZEV_MIMO_CENIK, akcni: 'Akční cena: ' + titul, varianta: 'Nová varianta: ' + titul }[k.ucel];
      break;
    case 'kasa':
      titul = 'Kasa';
      volby.push({ nazev: 'Beru z kasy', poznamka: 'PIN', vyska: 104, tuk: () => p.sPinem({ co: 'vyber' }) });
      volby.push({ nazev: 'Přidávám do kasy', poznamka: 'PIN', vyska: 104, tuk: () => p.sPinem({ co: 'vklad' }) });
      break;
    case 'uzavrena':
      titul = 'Akce je uzavřená';
      volby.push({ nazev: 'Připsat k uzavřené akci', poznamka: 'znovu otevře', hlavni: true, vyska: 104, tuk: () => p.pripsat() });
      break;
    case 'had': {
      const x = p.prodeje.find((y) => y.id === k.prodej);
      if (!x) break;
      titul = `${[x.nazev, x.varianta].filter(Boolean).join(' ')}, zaplaceno ${kc(x.cena)}`;
      volby.push({ nazev: 'Zrušit položku', poznamka: 'vrátit ' + kc(x.cena), hlavni: true, vyska: 104, tuk: () => p.zrusProdej(x.id) });
      volby.push({ nazev: 'Upravit cenu', vyska: 104, tuk: () => p.otevriCenu(x.id) });
      break;
    }
    case 'hadObjednavka': {
      const kusy = platne(p.prodejeAkce).filter((x) => x.zakaznik === k.zakaznik);
      const castka = kc(kusy.reduce((a, x) => a + x.cena, 0));
      titul = 'Objednávka, zaplaceno ' + castka;
      volby.push({ nazev: 'Zrušit celou objednávku', poznamka: 'vrátit ' + castka, hlavni: true, vyska: 104, tuk: () => p.zrusObjednavku(k.zakaznik) });
      break;
    }
    case 'dotazNapovedy':
      titul = 'Nápověda';
      volby.push({ nazev: 'Zobrazit nápovědu', hlavni: true, vyska: 104, tuk: () => p.ukazNapovedu('pult') });
      volby.push({ nazev: 'Ne', odpocet: DOTAZ_NAPOVEDY_MS, vyska: 88, tuk: () => p.zavriKartu() });
      break;
    case 'vysledek':
      titul = 'Oprava po zaplacení';
  }
  return { titul, barva, volby };
}

const POTVRDIT = { vyber: 'Zapsat výběr', vklad: 'Zapsat vklad', oprava: 'Upravit cenu', mimoCenik: 'Přidat k objednávce', akcni: 'Nastavit akční cenu', varianta: 'Přidat variantu' };

/** `vyska` je plocha nad dlaždicemi; když se karta nevejde, roztáhne se přes celou obrazovku. */
export function KartaPrekryv({ p, sirka, celkem, vyska, okraj, oblast, telefon }: { p: Pokladna; sirka: number; celkem: number; vyska: number; okraj: number; oblast: string; telefon: boolean }) {
  const k = p.obraz.karta!;
  const { titul, barva, volby } = obsah(p);
  const ciselnik = k.typ === 'pin' || k.typ === 'castka';
  const jePin = k.typ === 'pin';
  const jeVarianta = k.typ === 'castka' && k.ucel === 'varianta';

  // Napřed přes dlaždice, pak přes celou obrazovku, pak menší tlačítka nebo číselník vedle textu.
  const PLNA = jeVarianta ? 54 : 68;
  const vysledek = k.typ === 'vysledek';
  const pevne = vysledek ? 320 : ciselnik ? 85 + (jeVarianta ? 93 : 0) + (jePin ? 37 : 84) + 36 : 32 + 10 * (volby.length - 1);
  const telo = vysledek ? 0 : ciselnik ? 4 * PLNA : volby.reduce((a, v) => a + v.vyska, 0);
  const zvetsit = 76 + pevne + telo > vyska - 2 * okraj;
  const misto = (zvetsit ? celkem : vyska) - 2 * okraj;
  const vedle = ciselnik && zvetsit && sirka >= 600 && 76 + pevne + 240 > misto;
  const hlava = misto < 420 ? 2 : 10;
  const zbyva = misto - 56 - 2 * hlava;
  const vyskaKlavesy = Math.floor(Math.max(44, Math.min(vedle ? 76 : PLNA, (zbyva - (vedle ? 56 : pevne)) / 4)));
  const zmenseni = Math.min(1, (zbyva - pevne) / telo);

  const { podklad, text } = barva === undefined ? { podklad: '#16202B', text: '#FFFFFF' } : PALETA[barva];
  const potvrdit: ComponentChildren = k.typ === 'castka' && (
    <button class="tl tmavy" onClick={() => p.potvrdCastku()} style={{ minHeight: vedle ? 64 : 72, fontSize: 28 }}>
      {POTVRDIT[k.ucel]}
    </button>
  );
  const { zadani } = p.obraz;
  return (
    <div class="zavoj" style={{ gridArea: telefon || zvetsit ? '1 / 1 / -1 / -1' : oblast, padding: okraj }}>
      <div class="karta" data-posuv role="dialog" aria-modal="true" aria-label={titul} style={{ maxWidth: vedle ? 760 : ciselnik ? 440 : 560 }}>
        <div class="hlava" style={{ background: podklad, color: text, padding: `${hlava}px 10px ${hlava}px 24px` }}>
          <span>{titul}</span>
          <button class="ikona" onClick={() => p.zavriKartu()} aria-label="Zavřít">
            <Ikona jaka="zavrit" />
          </button>
        </div>
        {volby.length > 0 && (
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {volby.map((v) => (
              <button key={v.nazev} class="volba" onClick={v.tuk} style={{ minHeight: Math.max(44, Math.floor(v.vyska * zmenseni)), backgroundColor: v.hlavni ? '#16202B' : '#E1E7ED', color: v.hlavni ? '#fff' : undefined }}>
                <span>{v.nazev}</span>
                <small>{v.poznamka}</small>
                {v.odpocet && <span class="odpocet" style={{ animationDuration: v.odpocet + 'ms', background: v.hlavni ? '#fff' : 'var(--tma)' }} />}
              </button>
            ))}
          </div>
        )}
        {ciselnik && (
          <div style={{ padding: 16, display: 'flex', flexDirection: vedle ? 'row' : 'column', gap: '12px 16px' }}>
            <div style={{ flex: vedle ? '1 1 0' : 'none', minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12 }}>
              {jeVarianta && (
                <label class="pole">
                  Název varianty
                  <input class="maly" value={p.obraz.nazevVarianty} maxLength={30} onInput={(e) => p.zmenNazevVarianty(e.currentTarget.value)} />
                </label>
              )}
              <div style={{ textAlign: 'center', fontSize: 48, fontWeight: 700, lineHeight: 1.1, minHeight: 53 }} aria-label={jePin ? `Zadáno číslic: ${zadani.length}` : undefined}>
                {jePin ? '●'.repeat(zadani.length) + '○'.repeat(4 - zadani.length) : zadani ? kc(Number(zadani)) : '– Kč'}
              </div>
              {jePin && k.spatne && (
                <div role="alert" style={{ textAlign: 'center', fontSize: 22, fontWeight: 700, color: 'var(--cervena)' }}>
                  Špatný PIN, zkus to znovu.
                </div>
              )}
              {vedle && potvrdit}
            </div>
            <Klavesnice style={{ flex: vedle ? '1 1 0' : 'none' }} stisk={(x) => p.stiskni(x)} pismo={32} vyskaKlavesy={vyskaKlavesy} zrusit={jePin ? () => p.zavriKartu() : undefined} />
            {!vedle && potvrdit}
          </div>
        )}
        {k.typ === 'vysledek' && (
          <div style={{ padding: misto < 420 ? 12 : 24, display: 'flex', flexDirection: 'column', gap: misto < 420 ? 12 : 24, textAlign: 'center' }}>
            <div>
              <div style={{ fontSize: 32, fontWeight: 600 }}>{k.vratit >= 0 ? 'Vrátit' : 'Doplatit'}</div>
              <div style={{ fontSize: telefon || misto < 420 ? 80 : 112, fontWeight: 700, lineHeight: 1.05 }}>{kc(Math.abs(k.vratit))}</div>
            </div>
            <button class="tl tmavy" onClick={() => p.zavriKartu()} style={{ minHeight: 88, fontSize: 32 }}>
              Hotovo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
