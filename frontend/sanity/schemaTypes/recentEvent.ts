import {defineField, defineType} from 'sanity'

// One card in the Home page "recent events" section. Deliberately has no slug:
// events have no detail pages. The Home page shows the 3 with the latest event date.
export default defineType({
  name: 'recentEvent',
  title: 'Recent Event',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'excerpt',
      title: 'Short description',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alt text', type: 'string'})],
    }),
    defineField({
      name: 'eventDate',
      title: 'Event date',
      type: 'date',
      options: {dateFormat: 'D MMMM YYYY'},
      description: 'The Home page shows the 3 events with the latest dates, latest first.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'statusBadge',
      title: 'Status badge',
      type: 'string',
      description:
        'Text on the image, e.g. “Recently covered” or “Up next”. A badge containing “Up next” or “Upcoming” gets the highlighted card style.',
    }),
    defineField({
      name: 'categoryTag',
      title: 'Category tag',
      type: 'string',
      description: 'Shown over the bottom of the image, e.g. Cricket, Live sport, Live event.',
    }),
    defineField({
      name: 'footerLabel',
      title: 'Bottom label',
      type: 'string',
      description: 'Leave empty for “Event Coverage” (or “Upcoming Coverage” on a highlighted card).',
    }),
  ],
  orderings: [
    {
      title: 'Event date, newest first',
      name: 'eventDateDesc',
      by: [{field: 'eventDate', direction: 'desc'}],
    },
  ],
  preview: {
    select: {title: 'title', date: 'eventDate', badge: 'statusBadge', media: 'image'},
    prepare: ({title, date, badge, media}) => ({
      title,
      subtitle: [date, badge].filter(Boolean).join(' · '),
      media,
    }),
  },
})
