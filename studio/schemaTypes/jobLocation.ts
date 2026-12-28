import {defineField, defineType} from 'sanity'

// One document per office / hiring region (e.g. "Mumbai", "APAC").
// Open Positions pick one from this list, and editors can add a new location at any
// time (from "Job Locations" in the sidebar, or with "Create new" inside a position),
// so no code change is needed when the company opens a new location.
export default defineType({
  name: 'jobLocation',
  title: 'Job Location',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Location name',
      type: 'string',
      description: 'Shown on the job card, e.g. “Mumbai” or “APAC”.',
      validation: (r) => r.required(),
    }),
  ],
  orderings: [{title: 'Name (A–Z)', name: 'titleAsc', by: [{field: 'title', direction: 'asc'}]}],
  preview: {select: {title: 'title'}},
})
