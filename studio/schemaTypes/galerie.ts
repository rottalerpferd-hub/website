import {defineArrayMember, defineField, defineType} from 'sanity'

export const galerie = defineType({
  name: 'galerie',
  title: 'Bildergalerie',
  type: 'document',
  fields: [
    defineField({name: 'titel', title: 'Titel', type: 'string', initialValue: 'Zuchtschau', validation: (r) => r.required()}),
    defineField({name: 'slug', title: 'Adresse', type: 'slug', options: {source: 'titel'}, validation: (r) => r.required()}),
    defineField({name: 'jahr', title: 'Jahr', type: 'number', validation: (r) => r.required().min(1900).max(2100)}),
    defineField({name: 'titelbild', title: 'Titelbild', type: 'bild'}),
    defineField({
      name: 'bilder', title: 'Fotos', type: 'array',
      description: 'Mehrere Fotos auf einmal hierher ziehen.',
      of: [defineArrayMember({type: 'bild'})], options: {layout: 'grid'},
    }),
  ],
  orderings: [{title: 'Neueste zuerst', name: 'jahr', by: [{field: 'jahr', direction: 'desc'}]}],
  preview: {select: {title: 'titel', subtitle: 'jahr', media: 'titelbild'}},
})
