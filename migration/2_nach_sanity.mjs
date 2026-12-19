// Überträgt alle Inhalte von rottalerpferd.de nach Sanity.
// Läuft beliebig oft: feste Dokument-IDs (createOrReplace) und ein Bild-Zwischenspeicher (roh/assets.json).
//
// Aufruf:  cd migration && npm install && node 2_nach_sanity.mjs
// Braucht SANITY_WRITE_TOKEN in studio/.env.

import {createClient} from '@sanity/client'
import {readFileSync, writeFileSync, existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname, join} from 'node:path'

const HIER = dirname(fileURLToPath(import.meta.url))
const ROH = join(HIER, 'roh')
const env = Object.fromEntries(
  readFileSync(join(HIER, '..', 'studio', '.env'), 'utf8')
    .split(/\r?\n/).filter((z) => z.includes('=') && !z.trim().startsWith('#'))
    .map((z) => [z.slice(0, z.indexOf('=')).trim(), z.slice(z.indexOf('=') + 1).trim()]),
)
if (!env.SANITY_WRITE_TOKEN) throw new Error('SANITY_WRITE_TOKEN fehlt in studio/.env')

const client = createClient({
  projectId: env.SANITY_STUDIO_PROJECT_ID, dataset: env.SANITY_STUDIO_DATASET || 'production',
  token: env.SANITY_WRITE_TOKEN, apiVersion: '2025-01-01', useCdn: false,
})
const beispiel = JSON.parse(readFileSync(join(HIER, '..', 'web', 'src', 'data', 'beispiel.json'), 'utf8'))
const beitraege = JSON.parse(readFileSync(join(ROH, 'beitraege.json'), 'utf8'))
const galerien = JSON.parse(readFileSync(join(ROH, 'galerien.json'), 'utf8'))

// ---- Asset-Zwischenspeicher --------------------------------------------
const CACHE = join(ROH, 'assets.json')
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {}
let ungespeichert = 0
const speichern = () => { writeFileSync(CACHE, JSON.stringify(cache, null, 1)); ungespeichert = 0 }

async function laden(url, versuche = 4) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url)
      if (!r.ok) throw new Error(`${r.status} ${url}`)
      return Buffer.from(await r.arrayBuffer())
    } catch (e) {
      if (i >= versuche) throw e
      await new Promise((res) => setTimeout(res, 1500 * i))
    }
  }
}

async function wixBild(wixId) {
  if (cache[wixId]) return cache[wixId]
  const url = `https://static.wixstatic.com/media/${wixId}/v1/fit/w_2400,h_2400,q_90/${wixId}`
  const daten = await laden(url)
  const asset = await client.assets.upload('image', daten, {filename: wixId.replace('~mv2', ''), source: {name: 'wix', id: wixId, url}})
  cache[wixId] = asset._id
  if (++ungespeichert >= 10) speichern()
  return asset._id
}

async function datei(schluessel, url, art, dateiname) {
  if (cache[schluessel]) return cache[schluessel]
  const daten = await laden(url)
  const asset = await client.assets.upload(art, daten, {filename: dateiname})
  cache[schluessel] = asset._id
  speichern()
  return asset._id
}

async function wixVideo(videoId) {
  for (const q of ['1080p', '720p', '480p', '360p']) {
    try {
      return await datei(`video:${videoId}`, `https://video.wixstatic.com/video/${videoId}/${q}/mp4/file.mp4`, 'file', `${videoId}.mp4`)
    } catch { /* nächste Qualität */ }
  }
  return null
}

// Mehrere Aufgaben gleichzeitig, aber begrenzt.
async function parallel(liste, n, fn) {
  const erg = new Array(liste.length)
  let i = 0
  await Promise.all(Array.from({length: n}, async () => {
    while (i < liste.length) { const k = i++; erg[k] = await fn(liste[k], k) }
  }))
  return erg
}

const bildFeld = (assetId, alt = '', pos) => {
  const b = {_type: 'bild', asset: {_type: 'reference', _ref: assetId}, alt}
  if (pos) {
    const [x, y] = pos.split(' ').map((p) => parseFloat(p) / 100)
    b.hotspot = {_type: 'sanity.imageHotspot', x, y, width: 1, height: 1}
  }
  return b
}
const key = (i) => `k${i.toString(36)}${Math.random().toString(36).slice(2, 8)}`
const slugify = (s) => s.toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/^kopie-von-/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 96)

// ---- Portable Text aus den gelesenen Absätzen ---------------------------
function zuPortableText(blocks) {
  return blocks.map((b, i) => {
    const markDefs = []
    const children = []
    for (const s of b.spans) {
      const marks = []
      for (const m of s.marks) {
        if (typeof m === 'string') { if (!marks.includes(m)) marks.push(m) } else if (m.link) {
          let def = markDefs.find((d) => d.href === m.link)
          if (!def) { def = {_type: 'link', _key: key(markDefs.length), href: m.link}; markDefs.push(def) }
          marks.push(def._key)
        }
      }
      const letzte = children[children.length - 1]
      if (letzte && JSON.stringify(letzte.marks) === JSON.stringify(marks)) letzte.text += s.text
      else children.push({_type: 'span', _key: key(children.length), text: s.text, marks})
    }
    const block = {_type: 'block', _key: key(i), style: b.stil, markDefs, children}
    if (b.liste) { block.listItem = 'bullet'; block.level = 1 }
    return block
  }).filter((b) => b.children.some((c) => c.text.trim()))
}

function teaserAus(blocks) {
  const text = blocks.filter((b) => b.stil === 'normal').map((b) => b.spans.map((s) => s.text).join('')).join(' ').replace(/\s+/g, ' ').trim()
  if (text.length <= 220) return text
  return text.slice(0, 220).replace(/\s+\S*$/, '') + ' …'
}

// ---- Feste Inhalte -------------------------------------------------------
const WIX = {
  fanSilber: 'cf2476_88f33d577f9d407095e2e063a970ec99~mv2.jpg',
  fanGold: 'cf2476_5b47c3f8fda84debaecb29920baac3d2~mv2.jpg',
}
const IMG = join(HIER, '..', 'web', 'public')
async function lokalBild(pfad) {
  const schluessel = `lokal:${pfad}`
  if (cache[schluessel]) return cache[schluessel]
  const asset = await client.assets.upload('image', readFileSync(join(IMG, pfad)), {filename: pfad.split('/').pop()})
  cache[schluessel] = asset._id
  speichern()
  return asset._id
}
const VIDEOS = {
  'bibi-und-tina-moment-by-ines-lara': 'cf2476_d0dc07b60e6e4548a00682f08de7f240',
  'ausgelassen-in-neuhaus-fam-gerstners-welle-alouis': 'cf2476_41d96a1f7deb471ca2c4027f077b5bb5',
  'lebensfreude-am-mauthaus-ines-mit-landgraefin-landperle': 'cf2476_8545047a46da45e69d2d2d7d807305f8',
  'abendstimmung-bei-mintraching-anna-mit-diva-loki': 'cf2476_efe3c3b458df44df99ed110b4f08bfc7',
  'mein-pferd-beschreibt-seltene-rassen-wieder-dabei-der-rottaler-titelbild-hengst-moritz': 'cf2476_8d7d48e82277426c89fa207e7a18844f',
}

async function main() {
  const start = Date.now()
  const docs = []

  // 1) Einstellungen, Hengste, kleine Typen
  console.log('Einstellungen und feste Inhalte …')
  const e = beispiel.einstellungen
  const antrag = await datei('pdf:aufnahmeantrag', e.aufnahmeantrag, 'file', 'Aufnahmeantrag-Rottaler-Pferd.pdf')
  docs.push({
    _id: 'einstellungen', _type: 'einstellungen',
    heroBild: bildFeld(await lokalBild(e.heroBild.src), e.heroBild.alt, e.heroBild.pos),
    heroUntertitel: e.heroUntertitel,
    mitgliedBild: bildFeld(await lokalBild(e.mitgliedBild.src), e.mitgliedBild.alt, e.mitgliedBild.pos),
    aufnahmeantrag: {_type: 'file', asset: {_type: 'reference', _ref: antrag}},
    zahlen: e.zahlen.map((z, i) => ({_type: 'object', _key: key(i), ...z})),
    verein: {_type: 'object', ...e.verein}, fremdhengste: beispiel.fremdhengste,
    instagram: e.instagram, facebook: e.facebook, fotoNachweis: e.fotoNachweis,
  })
  for (const [i, h] of beispiel.hengste.entries()) {
    const {slug, bild, ...rest} = h
    docs.push({_id: `hengst-${slug}`, _type: 'hengst', ...rest, aktiv: true, reihenfolge: i + 1, bild: bildFeld(await lokalBild(bild.src), bild.alt, bild.pos)})
  }
  beispiel.termine.forEach((t, i) => docs.push({_id: `termin-${t.datum}-${i}`, _type: 'termin', ...t}))
  beispiel.vorstand.forEach((v, i) => docs.push({_id: `vorstand-${slugify(v.name)}`, _type: 'vorstand', ...v, reihenfolge: i + 1}))
  beispiel.verkauf.forEach((v, i) => docs.push({_id: `verkauf-${slugify(v.name)}`, _type: 'verkaufskontakt', ...v, reihenfolge: i + 1}))
  for (const [i, f] of beispiel.fanartikel.entries()) {
    const wix = i === 0 ? WIX.fanSilber : WIX.fanGold
    docs.push({_id: `fanartikel-${slugify(f.titel)}`, _type: 'fanartikel', ...f, reihenfolge: i + 1, bild: bildFeld(await wixBild(wix), f.titel)})
  }
  beispiel.links.forEach((l, i) => docs.push({_id: `link-${slugify(l.titel)}`, _type: 'linkEintrag', ...l, reihenfolge: i + 1}))

  // 2) Beiträge
  console.log(`${beitraege.length} Beiträge …`)
  const slugsVergeben = new Set()
  for (const [n, b] of beitraege.entries()) {
    let slug = slugify(b.alterSlug)
    while (slugsVergeben.has(slug)) slug += '-2'
    slugsVergeben.add(slug)
    const titelbildId = b.titelbild || b.bilder[0]?.id
    const galerie = b.bilder.filter((x) => x.id !== titelbildId)
    const galerieAssets = await parallel(galerie, 4, (x) => wixBild(x.id))
    const doc = {
      _id: `beitrag-${slug}`, _type: 'beitrag',
      titel: b.titel.replace(/\s+/g, ' ').trim(), slug: {_type: 'slug', current: slug}, alteAdresse: b.alterSlug,
      datum: b.datum, teaser: teaserAus(b.blocks), inhalt: zuPortableText(b.blocks),
      bilder: galerie.map((x, i) => ({...bildFeld(galerieAssets[i], x.alt), _key: key(i)})),
    }
    if (titelbildId) doc.bild = bildFeld(await wixBild(titelbildId), '')
    const videoId = VIDEOS[slug]
    if (videoId) {
      const v = await wixVideo(videoId)
      if (v) doc.video = {_type: 'file', asset: {_type: 'reference', _ref: v}}
    }
    docs.push(doc)
    console.log(`  ${String(n + 1).padStart(2)}/${beitraege.length} ${b.datum} ${galerie.length} Bilder${videoId ? ' + Video' : ''}  ${doc.titel.slice(0, 55)}`)
  }

  // 3) Galerien
  for (const g of galerien) {
    console.log(`Galerie ${g.titel}: ${g.bilder.length} Fotos …`)
    let fertig = 0
    const assets = await parallel(g.bilder, 5, async (x) => {
      const id = await wixBild(x.id)
      if (++fertig % 25 === 0) console.log(`    ${fertig}/${g.bilder.length}`)
      return id
    })
    docs.push({
      _id: `galerie-${g.jahr}`, _type: 'galerie', titel: g.titel,
      slug: {_type: 'slug', current: slugify(g.titel)}, jahr: g.jahr,
      titelbild: bildFeld(assets[0], g.titel),
      bilder: g.bilder.map((x, i) => ({...bildFeld(assets[i], x.alt || `${g.titel}, Foto ${i + 1}`), _key: key(i)})),
    })
  }
  speichern()

  // 4) Dokumente schreiben
  console.log(`${docs.length} Dokumente schreiben …`)
  for (let i = 0; i < docs.length; i += 50) {
    const tx = client.transaction()
    docs.slice(i, i + 50).forEach((d) => tx.createOrReplace(d))
    await tx.commit({visibility: 'async'})
  }
  console.log(`Fertig in ${Math.round((Date.now() - start) / 1000)} s. Bilder im Zwischenspeicher: ${Object.keys(cache).length}`)
}

main().catch((err) => { speichern(); console.error(err); process.exit(1) })
