const TYP = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const jeApple = (): boolean => /iPad|iPhone/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/**
 * Předá soubor tabletu. Na iPadu přes systémové „Sdílet“ (Uložit do Souborů, AirDrop, e-mail),
 * jinde běžným stažením. Jestli se soubor opravdu uložil, prohlížeč neřekne; proto se pokladna ptá obsluhy.
 * Vrací false, když obsluha sdílení zavřela.
 */
export async function predejSoubor(jmeno: string, data: Uint8Array): Promise<boolean> {
  const soubor = new File([data as BlobPart], jmeno, { type: TYP });
  if (jeApple() && navigator.canShare?.({ files: [soubor] })) {
    try {
      await navigator.share({ files: [soubor] });
      return true;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return false;
      // jiná chyba: zkusit obyčejné stažení
    }
  }
  const url = URL.createObjectURL(soubor);
  const a = document.createElement('a');
  a.href = url;
  a.download = jmeno;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return true;
}
