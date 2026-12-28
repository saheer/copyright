import {defineArrayMember, defineField, defineType} from 'sanity'

// One document per open role. The /careers page lists the ACTIVE ones, sorted by
// "Display order" (the 01 / 02 / 03 badge on the cards is the list position).
// The application form offers the same active roles in its "Position" dropdown.
export default defineType({
  name: 'jobOpening',
  title: 'Open Position',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Job title',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'employmentType',
      title: 'Job type',
      type: 'string',
      options: {list: ['Full-time', 'Part-time', 'Contract', 'Internship']},
    }),
    defineField({
      name: 'employmentTypeCustom',
      title: 'Job type (custom)',
      type: 'string',
      description:
        'Only if the type you need is not in the list above (e.g. “Fixed-term”). When filled in, it is shown instead of the dropdown value.',
    }),
    defineField({
      name: 'location',
      title: 'Location',
      type: 'reference',
      to: [{type: 'jobLocation'}],
      description:
        'Pick an existing location, or use “Create new” to add one. Locations can also be managed under “Job Locations” in the sidebar.',
    }),
    // Field name stays `locationMode` so positions that are already published keep their value.
    defineField({
      name: 'locationMode',
      title: 'Work mode',
      type: 'string',
      options: {list: ['Hybrid', 'Remote', 'On-site']},
    }),
    defineField({
      name: 'locationModeCustom',
      title: 'Work mode (custom)',
      type: 'string',
      description:
        'Only if the mode you need is not in the list above. When filled in, it is shown instead of the dropdown value.',
    }),
    defineField({
      name: 'summary',
      title: 'Short summary (shown on the card)',
      type: 'text',
      rows: 3,
      validation: (r) =>
        r.max(300).warning('Keep it under about 300 characters so the cards stay even.'),
    }),
    defineField({
      name: 'tags',
      title: 'Tags (skills or keywords)',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      options: {layout: 'tags'},
    }),
    defineField({
      name: 'order',
      title: 'Display order',
      type: 'number',
      description: '1 = first. Roles without a number are listed last.',
      initialValue: 1,
      validation: (r) => r.integer().min(1),
    }),
    defineField({
      name: 'isActive',
      title: 'Active (shown on the website)',
      type: 'boolean',
      description: 'Turn off to hide this role without deleting it.',
      initialValue: true,
    }),
  ],
  orderings: [
    {
      title: 'Display order',
      name: 'orderAsc',
      by: [
        {field: 'order', direction: 'asc'},
        {field: 'title', direction: 'asc'},
      ],
    },
  ],
  preview: {
    select: {
      title: 'title',
      type: 'employmentType',
      typeCustom: 'employmentTypeCustom',
      mode: 'locationMode',
      modeCustom: 'locationModeCustom',
      place: 'location.title',
      active: 'isActive',
    },
    prepare: ({title, type, typeCustom, mode, modeCustom, place, active}) => ({
      title,
      subtitle:
        [place, modeCustom || mode, typeCustom || type].filter(Boolean).join(' · ') +
        (active === false ? ' — hidden' : ''),
    }),
  },
})
