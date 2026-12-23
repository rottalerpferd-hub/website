import {defineArrayMember, defineField, defineType} from 'sanity'

export const einstellungen = defineType({
  name: 'einstellungen',
  title: 'Allgemeine Einstellungen',
  type: 'document',
  groups: [
    {name: 'start', title: 'Startseite', default: true},
    {name: 'verein', title: 'Verein und Impressum'},
  ],
  fields: [
    defineField({
      name: 'hinweis', title: 'Hinweisfenster auf der Startseite', type: 'object', group: 'start',
      description: 'Für Grüße oder wichtige Neuigkeiten. Erscheint beim Öffnen der Startseite als Fenster, das Besucher wegklicken können.',
      options: {collapsible: true, collapsed: false},
      fields: [
        defineField({name: 'aktiv', title: 'Anzeigen', type: 'boolean', initialValue: false}),
        defineField({name: 'titel', title: 'Überschrift', type: 'string', validation: (r) => r.custom((v, c) => ((c.parent as any)?.aktiv && !v ? 'Bitte eine Überschrift eintragen.' : true))}),
        defineField({name: 'text', title: 'Text', type: 'text', rows: 5}),
        defineField({name: 'bild', title: 'Bild (optional)', type: 'bild'}),
        defineField({name: 'linkText', title: 'Beschriftung des Knopfs (optional)', type: 'string', placeholder: 'z. B. Zum Beitrag'}),
        defineField({name: 'linkZiel', title: 'Wohin führt der Knopf?', type: 'string', description: 'z. B. /aktuelles/ oder eine volle Adresse mit https://', hidden: ({parent}) => !parent?.linkText}),
        defineField({name: 'bis', title: 'Anzeigen bis einschließlich', type: 'date', description: 'Danach verschwindet das Fenster von selbst. Leer lassen = bis es ausgeschaltet wird.'}),
      ],
    }),
    defineField({name: 'heroBild', title: 'Titelfoto der Startseite', type: 'bild', group: 'start'}),
    defineField({name: 'heroUntertitel', title: 'Text unter der Überschrift', type: 'text', rows: 3, group: 'start'}),
    defineField({name: 'mitglieder', title: 'Anzahl der Mitglieder', type: 'string', group: 'start', description: 'Erscheint auf der Startseite: „getragen von … Mitgliedern“. Z. B. „100“ oder „über 100“.'}),
    defineField({
      name: 'zahlen', title: 'Kennzahlen', type: 'array', group: 'start',
      of: [defineArrayMember({type: 'object', fields: [
        defineField({name: 'wert', title: 'Zahl', type: 'string'}),
        defineField({name: 'label', title: 'Beschriftung', type: 'string'}),
        defineField({name: 'hervorheben', title: 'Blau hervorheben', type: 'boolean'}),
        defineField({
          name: 'automatisch', title: 'Anzahl der Hengste automatisch zählen', type: 'boolean',
          description: 'Zeigt statt der eingetragenen Zahl, wie viele Hengste „In dieser Decksaison anzeigen“ haben. Bei der Beschriftung „Zuchthengste“ ist das automatisch an.',
        }),
      ], preview: {select: {title: 'wert', subtitle: 'label'}}})],
      validation: (r) => r.max(4),
    }),
    defineField({name: 'mitgliedBild', title: 'Foto beim Aufruf „Mitglied werden“', type: 'bild', group: 'start'}),
    defineField({name: 'aufnahmeantrag', title: 'Aufnahmeantrag (PDF)', type: 'file', options: {accept: 'application/pdf'}, group: 'start'}),
    defineField({name: 'fremdhengste', title: 'Hinweis Fremdhengste', type: 'text', rows: 3, group: 'start'}),
    defineField({
      name: 'verein', title: 'Verein (für Fußzeile und Impressum)', type: 'object', group: 'verein',
      fields: [
        defineField({name: 'name', title: 'Name des Vereins', type: 'string'}),
        defineField({name: 'vorsitz', title: '1. Vorsitzende/r', type: 'string'}),
        defineField({name: 'strasse', title: 'Straße', type: 'string'}),
        defineField({name: 'ort', title: 'PLZ und Ort', type: 'string'}),
        defineField({name: 'email', title: 'E-Mail', type: 'string'}),
        defineField({name: 'telefon', title: 'Telefon', type: 'string'}),
        defineField({name: 'registergericht', title: 'Registergericht', type: 'string', description: 'z. B. „Amtsgericht Weiden i. d. OPf.“'}),
        defineField({name: 'registernummer', title: 'Vereinsregisternummer', type: 'string', description: 'z. B. „VR 123“'}),
        defineField({
          name: 'verantwortlich', title: 'Verantwortlich für den Inhalt (§ 18 Abs. 2 MStV)', type: 'string',
          description: 'Name der verantwortlichen Person. Leer lassen, wenn es die/der 1. Vorsitzende ist (Anschrift wie oben).',
        }),
      ],
    }),
    defineField({name: 'datenschutz', title: 'Datenschutzerklärung', type: 'array', group: 'verein', of: [defineArrayMember({type: 'block'})]}),
    defineField({name: 'instagram', title: 'Instagram-Adresse', type: 'url', group: 'verein'}),
    defineField({name: 'facebook', title: 'Facebook-Adresse', type: 'url', group: 'verein'}),
    defineField({name: 'fotoNachweis', title: 'Fotonachweis (Fußzeile)', type: 'string', group: 'verein'}),
  ],
  preview: {prepare: () => ({title: 'Allgemeine Einstellungen'})},
})
