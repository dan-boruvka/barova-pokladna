export interface Barva {
  podklad: string;
  text: string;
  nazev: string;
}

/** Barvy skupin. Název jde do exportu a import podle něj barvu pozná, proto se nesmí měnit. */
export const PALETA: Barva[] = [
  { podklad: '#A3CDEB', text: '#16202B', nazev: 'Světle modrá' },
  { podklad: '#8E2748', text: '#FFFFFF', nazev: 'Vínová' },
  { podklad: '#F2B33D', text: '#16202B', nazev: 'Žlutá' },
  { podklad: '#1F5FA8', text: '#FFFFFF', nazev: 'Modrá' },
  { podklad: '#E8793A', text: '#16202B', nazev: 'Oranžová' },
  { podklad: '#5B3F8C', text: '#FFFFFF', nazev: 'Fialová' },
  { podklad: '#F0B6C8', text: '#16202B', nazev: 'Růžová' },
  { podklad: '#6B4A2F', text: '#FFFFFF', nazev: 'Hnědá' },
];

export function volnaBarva(pouzite: number[]): number {
  const volna = PALETA.findIndex((_, i) => !pouzite.includes(i));
  return volna < 0 ? 0 : volna;
}
