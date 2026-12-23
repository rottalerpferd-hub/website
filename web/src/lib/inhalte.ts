// Alle Inhalte der Website kommen über diese Datei.
// Ist SANITY_PROJECT_ID gesetzt, wird aus Sanity geladen, sonst aus src/data/beispiel.json.
import {createClient} from '@sanity/client'
import {toHTML} from '@portabletext/to-html'
import beispiel from '../data/beispiel.json'

export type Bild = {src: string; alt: string; pos?: string}
export type Hengst = {
  slug: string; name: string; zusatz?: string; badge?: string; bild: Bild
  geboren?: string; stockmass?: string; hlp?: string; hlpLabel?: string
  abstammung?: string; text?: string; kontaktName?: string; kontaktTelefon?: string
}
export type Beitrag = {
  slug: string; titel: string; datum: string; kategorie?: string; bild: Bild
  teaser?: string; html: string; bilder: Bild[]; video?: string; alteAdresse?: string
}
export type Termin = {
  datum: string; titel: string; ort?: string; uhrzeit?: string; beschreibung?: string
  // nur gesetzt, wenn der Termin eine eigene Seite hat (ausführliche Infos, Bild oder PDF)
  slug?: string; html?: string; bild?: Bild; datei?: string; dateiTitel?: string
}
export type Galerie = {slug: string; titel: string; jahr: number; anzahl: number; titelbild: Bild; bilder: Bild[]}
export type Einstellungen = {
  heroBild: Bild; heroUntertitel: string; mitgliedBild: Bild; aufnahmeantrag?: string
  zahlen: {wert: string; label: string; hervorheben?: boolean; automatisch?: boolean}[]
  verein: {name: string; vorsitz: string; strasse: string; ort: string; email: string; telefon: string; registergericht?: string; registernummer?: string; verantwortlich?: string}
  fremdhengste?: string; datenschutzHtml?: string; mitglieder?: string
  hinweis?: {aktiv?: boolean; titel?: string; text?: string; bild?: Bild; linkText?: string; linkZiel?: string; bis?: string}
  instagram?: string; facebook?: string; fotoNachweis?: string
}

const projectId = import.meta.env.SANITY_PROJECT_ID as string | undefined
const dataset = (import.meta.env.SANITY_DATASET as string | undefined) || 'production'
const client = projectId ? createClient({projectId, dataset, apiVersion: '2025-01-01', useCdn: false}) : null

export const nutztSanity = Boolean(client)
const PLATZHALTER: Bild = {src: '/img/platzhalter.jpg', alt: ''}

// ---- Bilder -------------------------------------------------------------
const BILD = `{"src": asset->url, "alt": coalesce(alt, ""), hotspot, "seitenverhaeltnis": asset->metadata.dimensions.aspectRatio}`
type RohBild = {src: string; alt: string; hotspot?: {x: number; y: number}; seitenverhaeltnis?: number} | null | undefined

function bild(roh: RohBild, breite = 1600): Bild {
  if (!roh?.src) return {src: '', alt: ''}
  // Sanity speichert beim bloßen Öffnen des Bildes einen Mittelpunkt (0.5/0.5). Den behandeln wir als „nicht gesetzt“,
  // damit der Standardausschnitt greift: bei Hochformat (meist ganzes Pferd) etwa ein Drittel von oben,
  // sonst oben (Köpfe von Personen, siehe .ph in global.css).
  const h = roh.hotspot
  const gesetzt = h && (Math.abs(h.x - 0.5) > 0.01 || Math.abs(h.y - 0.5) > 0.01)
  const hochformat = (roh.seitenverhaeltnis ?? 1) < 0.85
  const pos = gesetzt ? `${Math.round(h.x * 100)}% ${Math.round(h.y * 100)}%` : hochformat ? '50% 33%' : undefined
  return {src: `${roh.src}?w=${breite}&fit=max&auto=format&q=80`, alt: roh.alt, pos}
}

/** Kleinere Bildversion für Kacheln. Bei Beispieldaten unverändert. */
export function klein(b: Bild, breite = 800): Bild {
  return b.src.includes('cdn.sanity.io') ? {...b, src: b.src.replace(/w=\d+/, `w=${breite}`)} : b
}

function absaetzeZuHtml(absaetze: string[] = []): string {
  return absaetze.map((a) => `<p>${a.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`).join('')
}

// ---- Abfragen ------------------------------------------------------------
export async function einstellungen(): Promise<Einstellungen> {
  if (!client) return {...beispiel.einstellungen, fremdhengste: beispiel.fremdhengste}
  const e = await client.fetch(`*[_id == "einstellungen"][0]{
    heroBild ${BILD}, heroUntertitel, mitgliedBild ${BILD}, "aufnahmeantrag": aufnahmeantrag.asset->url,
    zahlen, verein, fremdhengste, datenschutz, instagram, facebook, fotoNachweis, mitglieder,
    hinweis{aktiv, titel, text, linkText, linkZiel, bis, bild ${BILD}} }`)
  return {
    ...beispiel.einstellungen,
    ...Object.fromEntries(Object.entries(e ?? {}).filter(([, v]) => v != null)),
    heroBild: e?.heroBild ? bild(e.heroBild, 2400) : beispiel.einstellungen.heroBild,
    mitgliedBild: e?.mitgliedBild ? bild(e.mitgliedBild, 2000) : beispiel.einstellungen.mitgliedBild,
    datenschutzHtml: e?.datenschutz ? toHTML(e.datenschutz) : undefined,
    hinweis: e?.hinweis ? {...e.hinweis, bild: e.hinweis.bild?.src ? bild(e.hinweis.bild, 1200) : undefined} : undefined,
  } as Einstellungen
}

export async function hengste(): Promise<Hengst[]> {
  if (!client) return beispiel.hengste
  const liste = await client.fetch(`*[_type == "hengst" && aktiv != false] | order(reihenfolge asc, name asc){
    "slug": _id, name, zusatz, badge, bild ${BILD}, geboren, stockmass, hlp, hlpLabel, abstammung, text, kontaktName, kontaktTelefon }`)
  return liste.map((h: any) => ({...h, bild: bild(h.bild)}))
}

export async function beitraege(): Promise<Beitrag[]> {
  if (!client) return beispiel.beitraege.map((b) => ({...b, html: absaetzeZuHtml(b.absaetze)}))
  const liste = await client.fetch(`*[_type == "beitrag" && defined(slug.current)] | order(datum desc){
    "slug": slug.current, titel, datum, kategorie, bild ${BILD}, teaser, inhalt, alteAdresse,
    "video": video.asset->url, "bilder": coalesce(bilder[] ${BILD}, []) }`)
  return liste.map((b: any) => ({
    ...b, bild: b.bild?.src ? bild(b.bild) : PLATZHALTER, bilder: b.bilder.map((x: RohBild) => bild(x)),
    html: b.inhalt ? toHTML(b.inhalt) : '',
  }))
}

// Adresse für eine Termin-Seite, z. B. „Zuchtschau Rottaler Pferd“ am 15.08.2027 → zuchtschau-rottaler-pferd-2027
export function adresse(text: string): string {
  return text.toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80)
}

// Alle Termine, auch vergangene (für die Termin-Seiten). termine() liefert nur die kommenden.
export async function alleTermine(): Promise<Termin[]> {
  if (!client) return beispiel.termine
  const roh = await client.fetch(`*[_type == "termin"] | order(datum asc){
    datum, titel, ort, uhrzeit, beschreibung, inhalt, bild ${BILD}, "datei": datei.asset->url, dateiTitel }`)
  const vergeben = new Set<string>()
  return roh.map(({inhalt, bild: b, ...t}: any) => {
    const hatSeite = (inhalt?.length ?? 0) > 0 || b?.src || t.datei
    if (!hatSeite) return {...t, datei: undefined}
    let slug = adresse(`${t.titel} ${t.datum.slice(0, 4)}`)
    if (vergeben.has(slug)) slug = adresse(`${t.titel} ${t.datum}`)
    vergeben.add(slug)
    return {...t, slug, html: inhalt ? toHTML(inhalt) : '', bild: b?.src ? bild(b) : undefined}
  })
}

export async function termine(): Promise<Termin[]> {
  const heute = new Date().toISOString().slice(0, 10)
  return (await alleTermine()).filter((t) => t.datum >= heute)
}

export async function galerien(): Promise<Galerie[]> {
  if (!client) return beispiel.galerien
  const liste = await client.fetch(`*[_type == "galerie" && defined(slug.current)] | order(jahr desc){
    "slug": slug.current, titel, jahr, "anzahl": count(bilder), titelbild ${BILD}, "bilder": coalesce(bilder[] ${BILD}, []) }`)
  return liste.map((g: any) => ({
    ...g, bilder: g.bilder.map((x: RohBild) => bild(x, 2000)),
    titelbild: bild(g.titelbild ?? g.bilder[0], 1000),
  }))
}

export async function vorstand(): Promise<{amt: string; name: string}[]> {
  return client ? client.fetch(`*[_type == "vorstand"] | order(reihenfolge asc){amt, name}`) : beispiel.vorstand
}

export async function verkauf(): Promise<{name: string; telefon?: string; email?: string}[]> {
  return client ? client.fetch(`*[_type == "verkaufskontakt"] | order(reihenfolge asc){name, telefon, email}`) : beispiel.verkauf
}

export async function fanartikel(): Promise<{titel: string; artikel: string[]; kontaktName?: string; kontaktTelefon?: string; bild?: Bild}[]> {
  if (!client) return beispiel.fanartikel
  const liste = await client.fetch(`*[_type == "fanartikel"] | order(reihenfolge asc){titel, artikel, kontaktName, kontaktTelefon, bild ${BILD}}`)
  return liste.map((f: any) => ({...f, artikel: f.artikel ?? [], bild: f.bild?.src ? bild(f.bild, 1000) : undefined}))
}

export async function links(): Promise<{titel: string; url: string}[]> {
  return client ? client.fetch(`*[_type == "linkEintrag"] | order(reihenfolge asc){titel, url}`) : beispiel.links
}

// ---- Formatierung --------------------------------------------------------
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
const TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']

function teile(iso: string) {
  const [j, m, t] = iso.split('-').map(Number)
  return {j, m, t, wochentag: TAGE[new Date(Date.UTC(j, m - 1, t)).getUTCDay()]}
}
export const datumLang = (iso: string) => { const d = teile(iso); return `${d.t}. ${MONATE[d.m - 1]} ${d.j}` }
export const datumKurz = (iso: string) => { const d = teile(iso); return `${String(d.t).padStart(2, '0')}.${String(d.m).padStart(2, '0')}.` }
export const wochentag = (iso: string) => teile(iso).wochentag
export const telLink = (nr = '') => `tel:${nr.replace(/[^\d+]/g, '').replace(/^0/, '+49')}`
