import {defineField, defineType} from 'sanity'
import {heroMediaFields} from './heroMedia'

// Singleton: texts of the /careers page. The job cards themselves come from the
// separate "Open Position" documents (see jobOpening.ts), not from this document.

export default defineType({
  name: 'careersPage',
  title: 'Careers Page',
  type: 'document',
  groups: [
    {name: 'hero', title: 'Hero', default: true},
    {name: 'positions', title: 'Open positions section'},
    {name: 'apply', title: 'Apply section'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    // ---------- Hero ----------
    defineField({
      name: 'heroEyebrow',
      title: 'Hero eyebrow (small text above the heading)',
      type: 'string',
      group: 'hero',
    }),
    defineField({
      name: 'heroHeadingWhite',
      title: 'Hero heading (white part)',
      type: 'string',
      group: 'hero',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'heroHeadingBlue',
      title: 'Hero heading (blue part)',
      type: 'string',
      group: 'hero',
    }),
    defineField({
      name: 'heroDescription',
      title: 'Hero description',
      type: 'text',
      rows: 3,
      group: 'hero',
    }),
    ...heroMediaFields({group: 'hero', imageField: 'heroBackground'}),
    defineField({
      name: 'heroBackground',
      title: 'Hero background image',
      type: 'image',
      group: 'hero',
      options: {hotspot: true},
      description: 'A dark navy tint is added automatically so the text stays readable.',
      fields: [defineField({name: 'alt', title: 'Alt text', type: 'string'})],
    }),

    // ---------- Open positions section ----------
    defineField({
      name: 'positionsEyebrow',
      title: 'Eyebrow',
      type: 'string',
      group: 'positions',
    }),
    defineField({
      name: 'positionsHeading',
      title: 'Heading',
      type: 'string',
      group: 'positions',
    }),
    defineField({
      name: 'positionsIntro',
      title: 'Intro text',
      type: 'text',
      rows: 3,
      group: 'positions',
    }),
    defineField({
      name: 'cardButtonLabel',
      title: 'Button text on each job card',
      type: 'string',
      group: 'positions',
      description: 'For example “Apply now”.',
    }),
    defineField({
      name: 'noPositionsMessage',
      title: 'Message when there are no open positions',
      type: 'text',
      rows: 2,
      group: 'positions',
      description: 'Shown instead of the cards when no Open Position is active.',
    }),

    // ---------- Apply section ----------
    defineField({
      name: 'applyEyebrow',
      title: 'Eyebrow',
      type: 'string',
      group: 'apply',
    }),
    defineField({
      name: 'applyHeading',
      title: 'Heading',
      type: 'string',
      group: 'apply',
    }),
    defineField({
      name: 'applyDescription',
      title: 'Description',
      type: 'text',
      rows: 3,
      group: 'apply',
    }),
    defineField({
      name: 'noteTitle',
      title: 'Note title',
      type: 'string',
      group: 'apply',
    }),
    defineField({
      name: 'noteText',
      title: 'Note text',
      type: 'text',
      rows: 3,
      group: 'apply',
    }),

    // ---------- SEO ----------
    defineField({name: 'seo', title: 'SEO', type: 'seoFields', group: 'seo'}),
  ],
  preview: {prepare: () => ({title: 'Careers Page'})},
})
