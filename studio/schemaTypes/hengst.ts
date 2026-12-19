import {defineField, defineType} from 'sanity'

export const hengst = defineType({
  name: 'hengst',
  title: 'Hengst',
  type: 'document',
  fields: [
    defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'zusatz', title: 'Namenszusatz', type: 'string', description: 'z. B. „(Rott.)“'}),
    defineField({name: 'aktiv', title: 'In dieser Decksaison anzeigen', type: 'boolean', initialValue: true}),
    defineField({name: 'reihenfolge', title: 'Reihenfolge', type: 'number', description: 'Kleinere Zahl steht weiter vorne.'}),
    defineField({name: 'badge', title: 'Hinweis auf dem Foto', type: 'string', description: 'z. B. „Gekört 2026“, sonst leer lassen'}),
    defineField({name: 'bild', title: 'Foto', type: 'bild', validation: (r) => r.required()}),
    defineField({name: 'abstammung', title: 'Abstammung', type: 'string'}),
    defineField({name: 'geboren', title: 'Geburtsjahr', type: 'string'}),
    defineField({name: 'stockmass', title: 'Stockmaß in Metern', type: 'string', description: 'z. B. „1,64“'}),
    defineField({name: 'hlp', title: 'HLP-Ergebnis', type: 'string'}),
    defineField({name: 'hlpLabel', title: 'Bezeichnung der HLP', type: 'string', initialValue: 'HLP'}),
    defineField({name: 'text', title: 'Deckinfos', type: 'text', rows: 4}),
    defineField({name: 'kontaktName', title: 'Ansprechpartner', type: 'string'}),
    defineField({name: 'kontaktTelefon', title: 'Telefon', type: 'string'}),
  ],
  orderings: [{title: 'Reihenfolge', name: 'reihenfolge', by: [{field: 'reihenfolge', direction: 'asc'}]}],
  preview: {select: {title: 'name', subtitle: 'abstammung', media: 'bild'}},
})
