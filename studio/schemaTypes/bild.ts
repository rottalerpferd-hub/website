import {defineField, defineType} from 'sanity'

// Bild mit Pflicht-Beschreibung (für Blinde und Suchmaschinen) und wählbarem Bildausschnitt.
export const bild = defineType({
  name: 'bild',
  title: 'Bild',
  type: 'image',
  options: {hotspot: true},
  fields: [
    defineField({
      name: 'alt',
      title: 'Was ist auf dem Bild zu sehen?',
      type: 'string',
      validation: (r) => r.required().warning('Bitte kurz beschreiben, z. B. „Hengst Eric an der Hand“.'),
    }),
  ],
})
