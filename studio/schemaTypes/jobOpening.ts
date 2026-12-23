import {defineField, defineType} from 'sanity'

// One document per role. Active openings appear as cards on /careers (in `order`) and
// in the "Role" dropdown of the application form. Hide a role with "Show on the website".
export default defineType({
  name: 'jobOpening',
  title: 'Job opening',
  type: 'document',
  fields: [
    defineField({
      name: 'order',
      title: 'Order',
      type: 'number',
      description:
        'Smaller numbers come first (1, 2, 3 …). The 01 / 02 / 03 badge on the card follows the position in the list, so gaps in the numbers are fine.',
      initialValue: 1,
      validation: (r) => r.required().integer().min(1),
    }),
    defineField({
      name: 'title',
      title: 'Job title',
      type: 'string',
      validation: (r) => r.required().max(80),
    }),
    defineField({
      name: 'employmentType',
      title: 'Employment type',
      type: 'string',
      options: {
        list: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'],
      },
      initialValue: 'Full-time',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'locationMode',
      title: 'Location · work mode',
      type: 'string',
      description: 'Shown in capitals under the title, e.g. “Mumbai · Hybrid” or “APAC · Remote”.',
      validation: (r) => r.required().max(60),
    }),
    defineField({
      name: 'summary',
      title: 'Short description',
      type: 'text',
      rows: 3,
      description: 'Two or three lines (about 150–200 characters) so the cards stay the same height.',
      validation: (r) => [
        r.required(),
        r.max(260).warning('Over 260 characters – the cards will get uneven.'),
      ],
    }),
    defineField({
      name: 'tags',
      title: 'Skill tags',
      type: 'array',
      of: [{type: 'string'}],
      options: {layout: 'tags'},
      description: 'Type a skill and press Enter. Three or four work best.',
      validation: (r) => r.max(6).warning('More than 6 tags will crowd the card.'),
    }),
    defineField({
      name: 'isActive',
      title: 'Show on the website',
      type: 'boolean',
      description: 'Turn off to hide this role (the card and the form option) without deleting it.',
      initialValue: true,
    }),
  ],
  orderings: [
    {
      title: 'Order',
      name: 'orderAsc',
      by: [
        {field: 'order', direction: 'asc'},
        {field: 'title', direction: 'asc'},
      ],
    },
  ],
  preview: {
    select: {title: 'title', order: 'order', location: 'locationMode', active: 'isActive'},
    prepare: ({title, order, location, active}) => ({
      title: `${order ?? '–'}. ${title ?? 'Untitled role'}`,
      subtitle: `${active === false ? 'Hidden · ' : ''}${location ?? ''}`,
    }),
  },
})
