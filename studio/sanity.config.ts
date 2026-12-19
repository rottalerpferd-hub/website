import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'

const EINZELNE = ['einstellungen']

export default defineConfig({
  name: 'rottaler',
  title: 'Rottaler Pferd',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'BITTE-EINTRAGEN',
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
            S.documentTypeListItem('beitrag').title('Aktuelles'),
            S.documentTypeListItem('termin').title('Termine'),
            S.documentTypeListItem('hengst').title('Hengste'),
            S.documentTypeListItem('galerie').title('Bildergalerien'),
            S.divider(),
            S.documentTypeListItem('vorstand').title('Vorstandschaft'),
            S.documentTypeListItem('verkaufskontakt').title('Verkaufspferde: Ansprechpartner'),
            S.documentTypeListItem('fanartikel').title('Fanartikel'),
            S.documentTypeListItem('linkEintrag').title('Links'),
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
