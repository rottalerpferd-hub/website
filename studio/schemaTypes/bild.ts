import {defineField, defineType} from 'sanity'

// Bild mit Pflicht-Beschreibung (für Blinde und Suchmaschinen) und wählbarem Bildausschnitt.
export const bild = defineType({
  name: 'bild',
  title: 'Bild',
  type: 'image',
  description: 'Bildausschnitt festlegen: im Bild auf das Stift-Symbol klicken und den Kreis auf das Wichtigste ziehen, z. B. den Kopf. Die Website schneidet das Bild dann so zu, dass dieser Punkt sichtbar bleibt.',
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
