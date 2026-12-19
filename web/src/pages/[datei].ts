// Weiterleitungen von alten Wix-Adressen (Netlify liest die Datei /_redirects).
import type {APIRoute, GetStaticPaths} from 'astro'
import {beitraege} from '../lib/inhalte'

export const getStaticPaths: GetStaticPaths = () => [{params: {datei: '_redirects'}}]

export const GET: APIRoute = async () => {
  const zeilen = [
    '/blog            /aktuelles/       301',
    '/blog/*          /aktuelles/       301',
    '/decksaison-2019 /hengste/         301',
    '/gaestebuch      /                 301',
  ]
  for (const b of await beitraege()) {
    if (b.alteAdresse) zeilen.push(`/post/${encodeURI(b.alteAdresse)} /aktuelles/${b.slug}/ 301`)
  }
  return new Response(zeilen.join('\n') + '\n', {headers: {'Content-Type': 'text/plain; charset=utf-8'}})
}
