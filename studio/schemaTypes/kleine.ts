import {defineArrayMember, defineField, defineType} from 'sanity'

const reihenfolge = defineField({name: 'reihenfolge', title: 'Reihenfolge', type: 'number', description: 'Kleinere Zahl steht weiter vorne.'})

export const vorstand = defineType({
  name: 'vorstand', title: 'Vorstandsmitglied', type: 'document',
  fields: [
    defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'amt', title: 'Amt', type: 'string', validation: (r) => r.required()}),
    reihenfolge,
  ],
  orderings: [{title: 'Reihenfolge', name: 'reihenfolge', by: [{field: 'reihenfolge', direction: 'asc'}]}],
  preview: {select: {title: 'name', subtitle: 'amt'}},
})

export const verkaufskontakt = defineType({
  name: 'verkaufskontakt', title: 'Ansprechpartner Verkaufspferde', type: 'document',
  fields: [
    defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'telefon', title: 'Telefon', type: 'string'}),
    defineField({name: 'email', title: 'E-Mail', type: 'string'}),
    reihenfolge,
  ],
  preview: {select: {title: 'name', subtitle: 'telefon'}},
})

export const fanartikel = defineType({
  name: 'fanartikel', title: 'Fanartikel-Gruppe', type: 'document',
  fields: [
    defineField({name: 'titel', title: 'Titel', type: 'string', description: 'z. B. „Fanartikel in Gold“', validation: (r) => r.required()}),
    defineField({name: 'bild', title: 'Foto (optional)', type: 'bild'}),
    defineField({name: 'artikel', title: 'Artikel', type: 'array', of: [defineArrayMember({type: 'string'})]}),
    defineField({name: 'kontaktName', title: 'Erhältlich bei', type: 'string'}),
    defineField({name: 'kontaktTelefon', title: 'Telefon', type: 'string'}),
    reihenfolge,
  ],
})

export const linkEintrag = defineType({
  name: 'linkEintrag', title: 'Link', type: 'document',
  fields: [
    defineField({name: 'titel', title: 'Name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'url', title: 'Adresse', type: 'url', validation: (r) => r.required()}),
    reihenfolge,
  ],
  preview: {select: {title: 'titel', subtitle: 'url'}},
})
