import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'

const EINZELNE = ['einstellungen']

export default defineConfig({
  name: 'rottaler',
  title: 'Rottaler Pferd',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || '6jnpyjnu',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Inhalte')
          .items([
            S.listItem().title('Allgemeine Einstellungen').id('einstellungen')
              .child(S.document().schemaType('einstellungen').documentId('einstellungen')),
            S.divider(),
            S.listItem().title('Aktuelles').id('beitrag').schemaType('beitrag').child(S.documentTypeList('beitrag').title('Aktuelles').defaultOrdering([{field: 'datum', direction: 'desc'}])),
            S.listItem().title('Termine').id('termin').schemaType('termin').child(S.documentTypeList('termin').title('Termine').defaultOrdering([{field: 'datum', direction: 'asc'}])),
            S.listItem().title('Hengste').id('hengst').schemaType('hengst').child(S.documentTypeList('hengst').title('Hengste').defaultOrdering([{field: 'reihenfolge', direction: 'asc'}])),
            S.listItem().title('Bildergalerien').id('galerie').schemaType('galerie').child(S.documentTypeList('galerie').title('Bildergalerien').defaultOrdering([{field: 'jahr', direction: 'desc'}])),
            S.divider(),
            S.listItem().title('Vorstandschaft').id('vorstand').schemaType('vorstand').child(S.documentTypeList('vorstand').title('Vorstandschaft').defaultOrdering([{field: 'reihenfolge', direction: 'asc'}])),
            S.listItem().title('Verkaufspferde: Ansprechpartner').id('verkaufskontakt').schemaType('verkaufskontakt').child(S.documentTypeList('verkaufskontakt').title('Verkaufspferde: Ansprechpartner').defaultOrdering([{field: 'reihenfolge', direction: 'asc'}])),
            S.listItem().title('Fanartikel').id('fanartikel').schemaType('fanartikel').child(S.documentTypeList('fanartikel').title('Fanartikel').defaultOrdering([{field: 'reihenfolge', direction: 'asc'}])),
            S.listItem().title('Links').id('linkEintrag').schemaType('linkEintrag').child(S.documentTypeList('linkEintrag').title('Links').defaultOrdering([{field: 'reihenfolge', direction: 'asc'}])),
          ]),
    }),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
    templates: (t) => t.filter(({schemaType}) => !EINZELNE.includes(schemaType)),
  },
  document: {
    actions: (prev, {schemaType}) =>
      EINZELNE.includes(schemaType) ? prev.filter(({action}) => action !== 'duplicate' && action !== 'delete') : prev,
  },
})
