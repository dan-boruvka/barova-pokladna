import qrcode from 'qrcode-generator';
import type { Ucet } from './typy';

const mod97 = (cislice: string): number => [...cislice].reduce((a, c) => (a * 10 + Number(c)) % 97, 0);

/** České číslo účtu nebo český IBAN → IBAN, jen když sedí kontrolní součty; jinak null. */
export function naIban(zadani: string): string | null {
  const t = zadani.replace(/\s/g, '').toUpperCase();
  // CZ + kontrolní číslice; C = 12, Z = 35
  if (/^CZ\d{22}$/.test(t)) return mod97(t.slice(4) + '1235' + t.slice(2, 4)) === 1 ? t : null;
  const m = /^(?:(\d{1,6})-)?(\d{2,10})\/(\d{4})$/.exec(t);
  if (!m) return null;
  const predcisli = (m[1] ?? '').padStart(6, '0');
  const cislo = m[2].padStart(10, '0');
  const vahy = [6, 3, 7, 9, 10, 5, 8, 4, 2, 1];
  const sedi = (x: string) =>
    [...x].reduce((a, c, i) => a + Number(c) * vahy[vahy.length - x.length + i], 0) % 11 === 0;
  if (!sedi(predcisli) || !sedi(cislo) || /^0+$/.test(cislo)) return null;
  const bban = m[3] + predcisli + cislo;
  return 'CZ' + String(98 - mod97(bban + '123500')).padStart(2, '0') + bban;
}

/** QR platba snese jen omezenou sadu znaků; hvězdička v ní odděluje pole. */
const proPlatbu = (text: string, delka: number): string =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7e]|\*/g, '').trim().slice(0, delka);

/** Text české QR platby (SPD 1.0); null, když účet není platný. */
export function textPlatby(ucet: Ucet, castka: number): string | null {
  const iban = naIban(ucet.cislo);
  if (!iban) return null;
  const prijemce = proPlatbu(ucet.prijemce, 35);
  const zprava = proPlatbu(ucet.zprava, 60);
  return [
    'SPD*1.0',
    'ACC:' + iban,
    'AM:' + castka.toFixed(2),
    'CC:CZK',
    prijemce && 'RN:' + prijemce,
    ucet.vs && 'X-VS:' + ucet.vs,
    zprava && 'MSG:' + zprava,
  ]
    .filter(Boolean)
    .join('*');
}

export interface QrKresba {
  velikost: number;
  /** Cesta pro SVG, jeden modul = jedna jednotka. */
  cesta: string;
}

export function nakresliQr(text: string): QrKresba {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const velikost = qr.getModuleCount();
  let cesta = '';
  for (let y = 0; y < velikost; y++) for (let x = 0; x < velikost; x++) if (qr.isDark(y, x)) cesta += `M${x} ${y}h1v1h-1z`;
  return { velikost, cesta };
}
