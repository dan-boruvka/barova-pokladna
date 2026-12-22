// Malý zapisovač a čtečka sešitů Excelu (.xlsx = zip s XML). Umí jen to, co pokladna potřebuje:
// texty, celá čísla a data; čte i soubor, který někdo mezitím uložil v Excelu.
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';

export type Bunka = string | number | Date | null;
export interface List {
  nazev: string;
  sloupce: { nazev: string; sirka?: number }[];
  radky: Bunka[][];
}

const HLAVICKA = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const MAX_VELIKOST = 20 * 1024 * 1024;

const proXml = (t: string): string =>
  t
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function sloupec(i: number): string {
  let s = '';
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}

/** Excel počítá dny od 30. 12. 1899 v místním čase. */
const excelDatum = (d: Date): number =>
  (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()) - Date.UTC(1899, 11, 30)) / 86400000;

function bunkaXml(b: Bunka, r: number, s: number, tucne: boolean): string {
  const kde = `r="${sloupec(s)}${r}"`;
  if (b === null || b === '') return '';
  if (typeof b === 'number') return `<c ${kde}><v>${b}</v></c>`;
  if (b instanceof Date) return `<c ${kde} s="1"><v>${excelDatum(b)}</v></c>`;
  return `<c ${kde} t="inlineStr"${tucne ? ' s="2"' : ''}><is><t xml:space="preserve">${proXml(b)}</t></is></c>`;
}

function listXml(l: List): string {
  const radky = [l.sloupce.map((s) => s.nazev), ...l.radky];
  return (
    `${HLAVICKA}<worksheet xmlns="${NS}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` +
    `<cols>${l.sloupce.map((s, i) => `<col min="${i + 1}" max="${i + 1}" width="${s.sirka ?? 14}" customWidth="1"/>`).join('')}</cols>` +
    `<sheetData>${radky.map((r, i) => `<row r="${i + 1}">${r.map((b, s) => bunkaXml(b, i + 1, s, i === 0)).join('')}</row>`).join('')}</sheetData></worksheet>`
  );
}

export function zapisSesit(listy: List[]): Uint8Array {
  const typ = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
  const soubory: Record<string, string> = {
    '[Content_Types].xml': `${HLAVICKA}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${typ}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${typ}.styles+xml"/>${listy.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${typ}.worksheet+xml"/>`).join('')}</Types>`,
    '_rels/.rels': `${HLAVICKA}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${HLAVICKA}<workbook xmlns="${NS}" xmlns:r="${REL}"><sheets>${listy.map((l, i) => `<sheet name="${proXml(l.nazev)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${HLAVICKA}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${listy.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${listy.length + 1}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': `${HLAVICKA}<styleSheet xmlns="${NS}"><numFmts count="1"><numFmt numFmtId="164" formatCode="d\\.m\\.yyyy\\ h:mm:ss"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
  };
  listy.forEach((l, i) => (soubory[`xl/worksheets/sheet${i + 1}.xml`] = listXml(l)));
  return zipSync(Object.fromEntries(Object.entries(soubory).map(([k, v]) => [k, strToU8(v)])));
}

const prvky = (kde: Element | Document, jmeno: string): Element[] => [...kde.getElementsByTagNameNS('*', jmeno)];

/** Text buňky; fonetické přepisy (rPh) do něj nepatří. */
const text = (e: Element): string =>
  prvky(e, 't')
    .filter((t) => t.parentElement?.localName !== 'rPh')
    .map((t) => t.textContent ?? '')
    .join('');

function xml(obsah: Uint8Array | undefined): Document {
  if (!obsah) throw new Error('Soubor není sešit Excelu.');
  const d = new DOMParser().parseFromString(strFromU8(obsah), 'application/xml');
  if (d.getElementsByTagName('parsererror').length) throw new Error('Soubor je poškozený.');
  return d;
}

/** Přečte jeden list podle názvu. Vrací řádky i s hlavičkou; null, když list v sešitu není. */
export function ctiList(data: Uint8Array, nazev: string): (string | number | null)[][] | null {
  let celkem = 0;
  const zip = (() => {
    try {
      return unzipSync(data, {
        filter: (f) => {
          if (!/\.(xml|rels)$/.test(f.name)) return false;
          celkem += f.originalSize;
          if (celkem > MAX_VELIKOST) throw new Error('Soubor je příliš velký.');
          return true;
        },
      });
    } catch (e) {
      if (e instanceof Error && e.message === 'Soubor je příliš velký.') throw e;
      throw new Error('Soubor není sešit Excelu.');
    }
  })();
  const list = prvky(xml(zip['xl/workbook.xml']), 'sheet').find((s) => s.getAttribute('name')?.trim() === nazev);
  if (!list) return null;
  const rid = list.getAttributeNS(REL, 'id') ?? list.getAttribute('r:id');
  const cil = prvky(xml(zip['xl/_rels/workbook.xml.rels']), 'Relationship').find((r) => r.getAttribute('Id') === rid)?.getAttribute('Target');
  if (!cil) throw new Error('Soubor je poškozený.');
  const sdilene = zip['xl/sharedStrings.xml'] ? prvky(xml(zip['xl/sharedStrings.xml']), 'si').map(text) : [];
  const out: (string | number | null)[][] = [];
  prvky(xml(zip[cil.startsWith('/') ? cil.slice(1) : 'xl/' + cil]), 'row').forEach((r, poradi) => {
    const radek: (string | number | null)[] = [];
    prvky(r, 'c').forEach((c, i) => {
      const pismena = /^[A-Z]+/.exec(c.getAttribute('r') ?? '')?.[0];
      const s = pismena ? [...pismena].reduce((a, z) => a * 26 + z.charCodeAt(0) - 64, 0) - 1 : i;
      if (s > 200) return;
      const v = prvky(c, 'v')[0]?.textContent ?? '';
      const typ = c.getAttribute('t');
      radek[s] =
        typ === 'inlineStr' ? text(c) : typ === 's' ? (sdilene[Number(v)] ?? '') : typ === 'str' || typ === 'b' || typ === 'e' ? v : v === '' ? null : Number(v);
    });
    const cislo = Number(r.getAttribute('r')) || poradi + 1;
    if (cislo <= 10000) out[cislo - 1] = Array.from(radek, (x) => x ?? null);
  });
  return Array.from(out, (r) => r ?? []);
}
