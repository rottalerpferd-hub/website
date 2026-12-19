import {defineArrayMember, defineField, defineType} from 'sanity'

export const beitrag = defineType({
  name: 'beitrag',
  title: 'Beitrag',
  type: 'document',
  fields: [
    defineField({name: 'titel', title: 'Überschrift', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'slug', title: 'Adresse (wird aus der Überschrift erzeugt)', type: 'slug', options: {source: 'titel', maxLength: 80}, validation: (r) => r.required()}),
    defineField({name: 'datum', title: 'Datum', type: 'date', initialValue: () => new Date().toISOString().slice(0, 10), validation: (r) => r.required()}),
    defineField({name: 'kategorie', title: 'Rubrik', type: 'string', options: {list: ['Zuchtschau', 'Körung', 'Verband', 'Verein', 'Termin']}}),
    defineField({name: 'bild', title: 'Titelbild', type: 'bild', validation: (r) => r.required()}),
    defineField({name: 'teaser', title: 'Kurztext für die Übersicht', type: 'text', rows: 3, validation: (r) => r.max(240)}),
    defineField({
      name: 'inhalt', title: 'Text', type: 'array',
      of: [defineArrayMember({type: 'block', styles: [{title: 'Absatz', value: 'normal'}, {title: 'Zwischenüberschrift', value: 'h2'}], lists: [{title: 'Aufzählung', value: 'bullet'}]})],
    }),
    defineField({name: 'bilder', title: 'Bildergalerie zum Beitrag', type: 'array', of: [defineArrayMember({type: 'bild'})], options: {layout: 'grid'}}),
  ],
  orderings: [{title: 'Neueste zuerst', name: 'datumAbsteigend', by: [{field: 'datum', direction: 'desc'}]}],
  preview: {select: {title: 'titel', subtitle: 'datum', media: 'bild'}},
})
