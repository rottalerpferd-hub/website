import {defineField, defineType} from 'sanity'

export const termin = defineType({
  name: 'termin',
  title: 'Termin',
  type: 'document',
  fields: [
    defineField({name: 'titel', title: 'Was?', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'datum', title: 'Wann?', type: 'date', validation: (r) => r.required()}),
    defineField({name: 'uhrzeit', title: 'Uhrzeit (optional)', type: 'string', description: 'z. B. „10:00 Uhr“'}),
    defineField({name: 'ort', title: 'Wo?', type: 'string'}),
    defineField({name: 'beschreibung', title: 'Weitere Infos (optional)', type: 'text', rows: 4}),
  ],
  orderings: [{title: 'Nach Datum', name: 'datum', by: [{field: 'datum', direction: 'asc'}]}],
  preview: {select: {title: 'titel', subtitle: 'datum'}},
})
