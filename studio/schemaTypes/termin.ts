import {defineArrayMember, defineField, defineType} from 'sanity'

export const termin = defineType({
  name: 'termin',
  title: 'Termin',
  type: 'document',
  fieldsets: [
    {
      name: 'seite', title: 'Eigene Seite (optional)',
      description: 'Sobald hier etwas steht, bekommt der Termin eine eigene Seite und wird in der Terminliste anklickbar. Für ein, zwei Sätze reicht das Feld „Weitere Infos“ oben.',
      options: {collapsible: true, collapsed: true},
    },
  ],
  fields: [
    defineField({name: 'titel', title: 'Was?', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'datum', title: 'Wann?', type: 'date', validation: (r) => r.required()}),
    defineField({name: 'uhrzeit', title: 'Uhrzeit (optional)', type: 'string', description: 'z. B. „10:00 Uhr“'}),
    defineField({name: 'ort', title: 'Wo?', type: 'string'}),
    defineField({name: 'beschreibung', title: 'Weitere Infos (optional)', type: 'text', rows: 4, description: 'Erscheint direkt unter dem Termin in der Liste.'}),
    defineField({
      name: 'inhalt', title: 'Ausführliche Infos', type: 'array', fieldset: 'seite',
      description: 'z. B. Programm, Anfahrt, Anmeldung',
      of: [defineArrayMember({type: 'block', styles: [{title: 'Absatz', value: 'normal'}, {title: 'Zwischenüberschrift', value: 'h2'}], lists: [{title: 'Aufzählung', value: 'bullet'}]})],
    }),
    defineField({name: 'bild', title: 'Bild', type: 'bild', fieldset: 'seite'}),
    defineField({name: 'datei', title: 'PDF zum Herunterladen', type: 'file', fieldset: 'seite', options: {accept: 'application/pdf'}, description: 'z. B. Ausschreibung, Einladung oder Anmeldeformular'}),
    defineField({name: 'dateiTitel', title: 'Beschriftung des Download-Knopfs', type: 'string', fieldset: 'seite', placeholder: 'PDF herunterladen', hidden: ({parent}) => !parent?.datei}),
  ],
  orderings: [{title: 'Nach Datum', name: 'datum', by: [{field: 'datum', direction: 'asc'}]}],
  preview: {select: {title: 'titel', subtitle: 'datum', media: 'bild'}},
})
