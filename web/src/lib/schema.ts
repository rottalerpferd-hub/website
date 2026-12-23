// schema.org-Daten (für Google und KI-Assistenten), die mehrere Seiten brauchen.
import type {Termin} from './inhalte'

export function veranstaltung(t: Termin, site: URL) {
  const u = t.uhrzeit?.match(/(\d{1,2})[:.](\d{2})/)
  return {
    '@type': 'Event', name: t.titel, description: t.beschreibung || undefined,
    startDate: u ? `${t.datum}T${u[1].padStart(2, '0')}:${u[2]}:00+02:00` : t.datum,
    eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: t.ort ? {'@type': 'Place', name: t.ort, address: {'@type': 'PostalAddress', streetAddress: t.ort, addressCountry: 'DE'}} : undefined,
    organizer: {'@id': new URL('/#verein', site).href},
    url: new URL(t.slug ? `/termine/${t.slug}/` : '/termine/', site).href,
    image: t.bild ? [t.bild.src.split('?')[0] + '?w=1200&auto=format'] : undefined,
  }
}
