import {defineField, defineType} from 'sanity'

// Singleton: copy of the /careers page (hero, "Open positions" header, application
// section) plus its SEO. The roles themselves are separate "Job openings" documents.
export default defineType({
  name: 'careersPage',
  title: 'Careers Page',
  type: 'document',
  groups: [
    {name: 'hero', title: 'Hero', default: true},
    {name: 'positions', title: 'Open Positions'},
    {name: 'apply', title: 'Application'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    // ---------- Hero ----------
    defineField({
      name: 'heroEyebrow',
      title: 'Eyebrow (small text above the heading)',
      type: 'string',
      group: 'hero',
      initialValue: 'Careers at CII',
    }),
    defineField({
      name: 'heroHeadingWhite',
      title: 'Heading – white part',
      type: 'string',
      group: 'hero',
      initialValue: 'Build a safer',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'heroHeadingBlue',
      title: 'Heading – blue part (second line)',
      type: 'string',
      group: 'hero',
      initialValue: 'digital environment.',
    }),
    defineField({
      name: 'heroDescription',
      title: 'Hero text',
      type: 'text',
      rows: 3,
      group: 'hero',
      initialValue:
        'Join a specialist team combining intelligence, technology and legal expertise to protect valuable rights worldwide.',
    }),
    defineField({
      name: 'heroBackground',
      title: 'Hero background image (optional)',
      type: 'image',
      group: 'hero',
      options: {hotspot: true},
      description:
        'Leave empty to use the default dark blue look. A dark blue tint is added automatically so the text stays readable.',
      fields: [defineField({name: 'alt', title: 'Alt text', type: 'string'})],
    }),

    // ---------- Open positions ----------
    defineField({
      name: 'positionsEyebrow',
      title: 'Eyebrow',
      type: 'string',
      group: 'positions',
      initialValue: 'Open positions',
    }),
    defineField({
      name: 'positionsHeading',
      title: 'Heading',
      type: 'string',
      group: 'positions',
      initialValue: 'Do work that matters.',
    }),
    defineField({
      name: 'positionsIntro',
      title: 'Intro text (shown to the right of the heading)',
      type: 'text',
      rows: 3,
      group: 'positions',
      initialValue:
        'We are looking for curious, precise and collaborative people who can turn complex digital challenges into focused action.',
    }),
    defineField({
      name: 'cardButtonLabel',
      title: 'Card button text',
      type: 'string',
      group: 'positions',
      description: 'The arrow is added automatically.',
      initialValue: 'Apply for this role',
    }),
    defineField({
      name: 'noPositionsMessage',
      title: 'Message when no position is open',
      type: 'text',
      rows: 2,
      group: 'positions',
      description:
        'Shown instead of the cards when every job opening is hidden (or none exists). The form then offers a “General application”.',
      initialValue:
        'There are no open positions right now. You can still introduce yourself with the form below.',
    }),

    // ---------- Application ----------
    defineField({
      name: 'applyEyebrow',
      title: 'Eyebrow',
      type: 'string',
      group: 'apply',
      initialValue: 'Apply to CII',
    }),
    defineField({
      name: 'applyHeading',
      title: 'Heading',
      type: 'string',
      group: 'apply',
      initialValue: 'Start your application.',
    }),
    defineField({
      name: 'applyDescription',
      title: 'Helper text',
      type: 'text',
      rows: 3,
      group: 'apply',
      initialValue:
        'Tell us about your experience and the role that interests you. Fields marked with an asterisk are required.',
    }),
    defineField({
      name: 'noteTitle',
      title: 'Note card – title',
      type: 'string',
      group: 'apply',
      description: 'Leave both note fields empty to hide the small note card.',
      initialValue: 'How we use your details',
    }),
    defineField({
      name: 'noteText',
      title: 'Note card – text',
      type: 'text',
      rows: 3,
      group: 'apply',
      initialValue:
        'We use what you share only to assess your application. Please upload your CV as a PDF, DOC or DOCX file.',
    }),

    // ---------- SEO ----------
    defineField({name: 'seo', title: 'SEO', type: 'seoFields', group: 'seo'}),
  ],
  preview: {prepare: () => ({title: 'Careers Page'})},
})
