import {defineField, defineType} from 'sanity'
import {heroMediaFields} from './heroMedia'

// The /digital-digest listing page: hero banner and SEO settings.
export default defineType({
  name: 'digestPage',
  title: 'Digital Digest Page',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Internal title',
      type: 'string',
      initialValue: 'Digital Digest Page',
      readOnly: true,
    }),
    defineField({
      name: 'heroTitle',
      title: 'Hero title',
      type: 'string',
      description: 'Leave empty to show "Your Weekly Digital Digest."',
    }),
    defineField({
      name: 'heroSubtitle',
      title: 'Hero subtitle',
      type: 'text',
      rows: 3,
      description: 'Leave empty to keep the default introduction text.',
    }),
    ...heroMediaFields({imageField: 'heroImage'}),
    defineField({
      name: 'heroImage',
      title: 'Hero background image',
      type: 'image',
      options: {hotspot: true},
      description: 'Optional. A plain navy background is used if there is no image or video.',
      fields: [defineField({name: 'alt', title: 'Alt text', type: 'string'})],
    }),
    defineField({name: 'seo', title: 'SEO', type: 'seoFields'}),
  ],
  preview: {prepare: () => ({title: 'Digital Digest Page'})},
})
