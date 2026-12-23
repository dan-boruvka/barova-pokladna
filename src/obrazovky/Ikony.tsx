const CESTY = {
  dolu: 'M5 9l7 7 7-7',
  nahoru: 'M5 15l7-7 7 7',
  vpravo: 'M9 5l7 7-7 7',
  vlevo: 'M15 5l-7 7 7 7',
  zavrit: 'M5 5l14 14M19 5L5 19',
  minus: 'M5 12h14',
  zamek: 'M4 11h16v10H4zM8 11V7a4 4 0 0 1 8 0v4',
  kos: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  otaznik: 'M9.2 9a2.9 2.9 0 1 1 4.3 2.5c-.9.5-1.5 1.2-1.5 2.2V14.5M12 18.6v.1',
  hvezda: 'M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z',
};

export function Ikona({ jaka, velikost = 28, tloustka = 3, vypln = 'none' }: { jaka: keyof typeof CESTY; velikost?: number; tloustka?: number; vypln?: string }) {
  return (
    <svg width={velikost} height={velikost} viewBox="0 0 24 24" fill={vypln} stroke="currentColor" stroke-width={tloustka} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d={CESTY[jaka]} />
    </svg>
  );
}
