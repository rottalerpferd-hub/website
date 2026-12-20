// Kurzbeschreibung für KI-Assistenten (llmstxt.org). Wird bei jedem Build aus den Inhalten erzeugt.
import type {APIRoute} from 'astro'
import {einstellungen, hengste, termine, beitraege, galerien, datumLang} from '../lib/inhalte'

export const GET: APIRoute = async ({site}) => {
  const url = (pfad: string) => new URL(pfad, site ?? 'https://www.rottalerpferd.de').href
  const [e, h, t, b, g] = await Promise.all([einstellungen(), hengste(), termine(), beitraege(), galerien()])
  const zeilen = [
    `# ${e.verein.name}`,
    '',
    '> Verein zur Erhaltung und Förderung des Rottaler Pferdes, einer seltenen bayerischen Warmblutrasse aus dem Rottal in Niederbayern. Die Rasse steht auf der Roten Liste der GEH (Gesellschaft zur Erhaltung alter und gefährdeter Haustierrassen).',
    '',
    '## Die Rasse',
    '',
    '- Erstes Rottaler Stutbuch 1907, erneuert 1994. Anerkannt werden alle bis 1963 in Bayern eingetragenen Abstammungen.',
    '- Das Stutbuch betreut der Regionalverband Niederbayern-Oberpfalz. Zuchtschwerpunkte: Niederbayern, Oberpfalz, Franken.',
    '- Zuchtziel: edles, kräftiges Warmblut, Stockmaß 160 bis 165 cm, möglichst gedeckte Farben.',
    '- Eigenschaften: umgänglich, robust, stark und leistungsbereit für Reiten, Fahren und Zug; bei allen Rottalern werden Wesenstests durchgeführt.',
    ...e.zahlen.map((z) => `- ${z.label}: ${/zuchthengst/i.test(z.label) ? h.length : z.wert}`),
    '',
    '## Hengste der aktuellen Decksaison',
    '',
    ...h.map((x) => `- [${x.name}${x.zusatz ? ' ' + x.zusatz : ''}](${url('/hengste/#' + x.slug)}): ${[x.geboren && 'geboren ' + x.geboren, x.stockmass && x.stockmass + ' m', x.abstammung].filter(Boolean).join(', ')}`),
    '',
    '## Seiten',
    '',
    `- [Startseite](${url('/')}): Rasse, Zuchtziel, Verein und Mitgliedschaft`,
    `- [Hengste](${url('/hengste/')}): Deckhengste mit Abstammung, Maßen und Ansprechpartnern`,
    `- [Termine](${url('/termine/')}): Zuchtschau, Jahreshauptversammlung und weitere Veranstaltungen`,
    `- [Aktuelles](${url('/aktuelles/')}): ${b.length} Berichte aus dem Vereinsleben seit ${b.at(-1)?.datum.slice(0, 4) ?? ''}`,
    `- [Archiv](${url('/archiv/')}): Fotogalerien der Zuchtschauen ${g.map((x) => x.jahr).join(', ')}`,
    `- [Verkaufspferde](${url('/verkaufspferde/')}): Ansprechpartner für Rottaler zum Kauf`,
    `- [Kontakt](${url('/kontakt/')})`,
  ]
  if (t.length) {
    zeilen.push('', '## Nächste Termine', '', ...t.map((x) => `- ${datumLang(x.datum)}: ${x.titel}${x.ort ? ', ' + x.ort : ''}`))
  }
  zeilen.push('', '## Neueste Beiträge', '', ...b.slice(0, 10).map((x) => `- [${x.titel}](${url('/aktuelles/' + x.slug + '/')}) (${datumLang(x.datum)})`))
  zeilen.push('', '## Verein', '', `- ${e.verein.name}, ${e.verein.strasse}, ${e.verein.ort}`, e.verein.email ? `- E-Mail: ${e.verein.email}` : '', e.instagram ? `- Instagram: ${e.instagram}` : '', e.facebook ? `- Facebook: ${e.facebook}` : '')
  return new Response(zeilen.filter((z, i, a) => z !== '' || a[i - 1] !== '').join('\n') + '\n', {headers: {'Content-Type': 'text/plain; charset=utf-8'}})
}
