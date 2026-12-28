import {defineArrayMember, defineField, defineType} from 'sanity'
import {DEFAULT_FAQ_HERO_TITLE, DEFAULT_FAQS} from '../faqDefaults'
import {heroMediaFields} from './heroMedia'

// Singleton: the /copyright-account-suspension-faqs page.

export default defineType({
  name: 'faqPage',
  title: 'Copyright & Account Suspension FAQs',
  type: 'document',
  groups: [
    {name: 'hero', title: 'Hero', default: true},
    {name: 'faqs', title: 'Questions'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    // ---------- Hero ----------
    defineField({
      name: 'heroTitle',
      title: 'Page title',
      type: 'string',
      group: 'hero',
      initialValue: DEFAULT_FAQ_HERO_TITLE,
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'heroSubtitle',
      title: 'Short text under the title (optional)',
      type: 'text',
      rows: 3,
      group: 'hero',
    }),
    ...heroMediaFields({group: 'hero', imageField: 'heroImage'}),
    defineField({
      name: 'heroImage',
      title: 'Background image (optional)',
      type: 'image',
      group: 'hero',
      options: {hotspot: true},
      description: 'A dark tint is added automatically so the white title stays readable.',
      fields: [defineField({name: 'alt', title: 'Alt text', type: 'string'})],
    }),

    // ---------- Questions ----------
    defineField({
      name: 'faqs',
      title: 'Questions & answers',
      type: 'array',
      group: 'faqs',
      description:
        'Drag to reorder. Numbers (1., 2., …) are added automatically, so type the question without a number.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'faq',
          title: 'Question',
          fields: [
            defineField({
              name: 'question',
              title: 'Question',
              type: 'string',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'answer',
              title: 'Answer',
              type: 'text',
              rows: 5,
              description: 'Leave a blank line between paragraphs.',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'defaultOpen',
              title: 'Open when the page loads',
              type: 'boolean',
              initialValue: false,
            }),
          ],
          preview: {
            select: {title: 'question', subtitle: 'answer'},
            prepare: ({title, subtitle}) => ({
              title,
              subtitle: subtitle ? `${String(subtitle).slice(0, 80)}…` : undefined,
            }),
          },
        }),
      ],
      initialValue: DEFAULT_FAQS.map((f) => ({_type: 'faq', ...f})),
    }),

    // ---------- SEO ----------
    defineField({name: 'seo', title: 'SEO', type: 'seoFields', group: 'seo'}),
  ],
  preview: {prepare: () => ({title: 'Copyright & Account Suspension FAQs'})},
})
