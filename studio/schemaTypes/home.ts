import type {FileValue, ImageValue} from 'sanity'
import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'home',
  title: 'Home Page',
  type: 'document',
  groups: [
    {name: 'hero', title: 'Hero Banner', default: true},
    {name: 'logos', title: 'Logo Slider'},
    {name: 'stats', title: 'Statistics'},
    {name: 'landscape', title: 'Digital IP Landscape'},
    {name: 'approach', title: 'Vigilance · Evidence · Action'},
    {name: 'services', title: 'Our Services'},
    {name: 'events', title: 'Recent Events'},
    {name: 'testimonials', title: 'Client Speak (Testimonials)'},
    {name: 'newsletter', title: 'Newsletter Section'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Internal Title',
      type: 'string',
      initialValue: 'Home Page',
      readOnly: true,
    }),
    defineField({
      name: 'heroHeadingWhite',
      title: 'Heading (white part)',
      type: 'string',
      group: 'hero',
      initialValue: 'Leading Digital Rights',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'heroHeadingBlue',
      title: 'Heading (blue part)',
      type: 'string',
      group: 'hero',
      initialValue: 'Protection with Agency',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'heroDescription',
      title: 'Description paragraphs',
      type: 'array',
      group: 'hero',
      of: [{type: 'text', rows: 3}],
      initialValue: [
        'Copyright Integrity is a world leader in protecting intellectual property from threats of online piracy.',
        "This commitment has created a global digital rights protection agency that works with some of the world's most iconic and trusted brands.",
      ],
      validation: (r) => r.min(1).max(3),
    }),
    defineField({
      name: 'heroMediaType',
      title: 'Background type',
      type: 'string',
      group: 'hero',
      description:
        'Choose Image or Video. You can switch at any time; the other upload is kept, just not shown.',
      options: {
        list: [
          {title: 'Image', value: 'image'},
          {title: 'Video', value: 'video'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'image',
    }),
    defineField({
      name: 'heroBackground',
      title: 'Background image',
      type: 'image',
      group: 'hero',
      description:
        'Shown when Background type is Image. Also used as the fallback while a video loads.',
      options: {hotspot: true},
      fields: [
        defineField({name: 'alt', title: 'Alt text', type: 'string'}),
      ],
      hidden: ({document}) => document?.heroMediaType === 'video',
      validation: (r) =>
        r.custom<ImageValue>((value, context) => {
          const type = (context.document as {heroMediaType?: string} | undefined)?.heroMediaType
          if (type === 'video') return true
          return value?.asset ? true : 'Add a background image (or switch the type to Video).'
        }),
    }),
    defineField({
      name: 'heroBackgroundVideo',
      title: 'Background video',
      type: 'file',
      group: 'hero',
      description:
        'MP4 (H.264) or WebM. Plays muted and looped behind the heading, so no sound is needed. Keep it short (10-20 s), 1080p or lower and under about 10 MB.',
      options: {accept: 'video/mp4,video/webm'},
      hidden: ({document}) => document?.heroMediaType !== 'video',
      validation: (r) =>
        r.custom<FileValue>((value, context) => {
          const type = (context.document as {heroMediaType?: string} | undefined)?.heroMediaType
          if (type !== 'video') return true
          return value?.asset ? true : 'Upload a video (or switch the type to Image).'
        }),
    }),
    defineField({
      name: 'heroVideoPoster',
      title: 'Video poster image (optional)',
      type: 'image',
      group: 'hero',
      description:
        'Shown while the video loads, and for visitors who prefer reduced motion. If empty, the Background image is used.',
      options: {hotspot: true},
      hidden: ({document}) => document?.heroMediaType !== 'video',
    }),
    defineField({
      name: 'heroButtonText',
      title: 'Button text',
      type: 'string',
      group: 'hero',
      initialValue: 'Learn About Our Approach',
    }),
    defineField({
      name: 'heroButtonLink',
      title: 'Button link',
      type: 'string',
      group: 'hero',
      initialValue: '/about-us',
    }),
    defineField({
      name: 'logos',
      title: 'Partner logos (slider)',
      type: 'array',
      group: 'logos',
      description: 'Drag & drop several images at once. Drag the rows to change the order.',
      of: [
        {
          type: 'image',
          options: {hotspot: false},
          fields: [
            defineField({
              name: 'name',
              title: 'Brand name (used as alt text)',
              type: 'string',
            }),
          ],
        },
      ],
      validation: (r) => r.min(4).warning('Add at least 4 logos for a smooth slider'),
    }),
    defineField({
      name: 'statsItems',
      title: 'Statistics',
      type: 'array',
      group: 'stats',
      description: 'Up to 4 headline numbers, shown side by side. Drag to reorder.',
      of: [
        {
          type: 'object',
          name: 'stat',
          title: 'Statistic',
          fields: [
            defineField({
              name: 'eyebrow',
              title: 'Small label above the number (optional)',
              type: 'string',
              description: 'Shown in capitals with a dot, e.g. Content Protection',
            }),
            defineField({
              name: 'value',
              title: 'Number',
              type: 'string',
              description: 'Type it exactly as it should appear, e.g. 200,000+ or 50M+',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'label',
              title: 'Label',
              type: 'string',
              description: 'e.g. Hours of content protected',
              validation: (r) => r.required(),
            }),
          ],
          preview: {
            select: {title: 'value', label: 'label', eyebrow: 'eyebrow'},
            prepare: ({title, label, eyebrow}) => ({
              title,
              subtitle: [eyebrow, label].filter(Boolean).join(' · '),
            }),
          },
        },
      ],
      validation: (r) => r.min(1).max(4),
    }),
    defineField({
      name: 'statsNote',
      title: 'Footnote / disclaimer',
      type: 'string',
      group: 'stats',
      description: 'Small text under a thin divider at the bottom of the card. Leave empty to hide it.',
    }),
    defineField({
      name: 'landscapeHeading',
      title: 'Section heading',
      type: 'string',
      group: 'landscape',
      initialValue: 'Current Digital IP Landscape',
    }),
    defineField({
      name: 'landscapeDescription',
      title: 'Section description',
      type: 'text',
      rows: 3,
      group: 'landscape',
      description: 'Short paragraph shown on the right of the heading.',
      initialValue:
        'Digital environments introduce borderless and systematic threats to proprietary IP assets.',
    }),
    defineField({
      name: 'landscapeCards',
      title: 'Cards',
      type: 'array',
      group: 'landscape',
      description: 'Image or video cards shown in a 3-column grid. Drag to reorder.',
      of: [
        {
          type: 'object',
          name: 'landscapeCard',
          title: 'Card',
          fields: [
            defineField({
              name: 'title',
              title: 'Title',
              type: 'string',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'description',
              title: 'Description',
              type: 'text',
              rows: 3,
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'mediaType',
              title: 'Card media',
              type: 'string',
              description:
                'Image shows a still picture. Video shows the picture first and plays the video while a visitor hovers over the card (or taps it on a phone). You can switch at any time; the other upload is kept, just not shown.',
              options: {
                list: [
                  {title: 'Image', value: 'image'},
                  {title: 'Video (plays on hover)', value: 'video'},
                ],
                layout: 'radio',
                direction: 'horizontal',
              },
              initialValue: 'image',
            }),
            defineField({
              name: 'image',
              title: 'Background image',
              type: 'image',
              options: {hotspot: true},
              description:
                'Portrait image works best (3:4). Use the hotspot to choose the focus area. With a video, this is the picture shown before it plays (unless you add a separate poster below).',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'cardVideo',
              title: 'Card video',
              type: 'file',
              description:
                'MP4 (H.264) or WebM. Plays muted and looped, so no sound is needed. Keep it short (5-15 s), portrait or square, 1080p or lower and under about 5 MB.',
              options: {accept: 'video/mp4,video/webm'},
              hidden: ({parent}) => (parent as {mediaType?: string} | undefined)?.mediaType !== 'video',
              validation: (r) =>
                r.custom<FileValue>((value, context) => {
                  const type = (context.parent as {mediaType?: string} | undefined)?.mediaType
                  if (type !== 'video') return true
                  return value?.asset ? true : 'Upload a video (or switch the card media to Image).'
                }),
            }),
            defineField({
              name: 'posterImage',
              title: 'Video poster image (optional)',
              type: 'image',
              options: {hotspot: true},
              description:
                'Shown before the video plays and for visitors who prefer reduced motion. If empty, the Background image above is used.',
              hidden: ({parent}) => (parent as {mediaType?: string} | undefined)?.mediaType !== 'video',
            }),
          ],
          preview: {select: {title: 'title', subtitle: 'description', media: 'image'}},
        },
      ],
      validation: (r) => r.min(1).max(6),
    }),
    defineField({
      name: 'approachHeading',
      title: 'Section heading',
      type: 'string',
      group: 'approach',
      initialValue: 'Vigilance. Evidence. Action.',
    }),
    defineField({
      name: 'approachDescription',
      title: 'Section description',
      type: 'text',
      rows: 3,
      group: 'approach',
      description: 'Paragraph shown on the right of the heading.',
      initialValue:
        'Our forward thinking data-driven strategy uses vigilance, evidence, and action that focusses on meaningful digital protection.',
    }),
    defineField({
      name: 'approachSteps',
      title: 'Steps (columns)',
      type: 'array',
      group: 'approach',
      description: 'Shown side by side in the dark card. Drag to reorder.',
      of: [
        {
          type: 'object',
          name: 'approachStep',
          title: 'Step',
          fields: [
            defineField({
              name: 'iconFile',
              title: 'Icon (SVG or PNG)',
              // `file` instead of `image`: Sanity's image input can't preview SVGs
              // (it hangs on "Loading"); a file field uploads them without problems.
              type: 'file',
              options: {accept: 'image/svg+xml,image/png,image/jpeg,image/webp'},
              description:
                'Upload an SVG (or PNG). If left empty, the default icon for this position is used.',
            }),
            // Old field kept (hidden) so existing data raises no "unknown field" warning.
            defineField({
              name: 'icon',
              title: 'Icon (old – not used)',
              type: 'image',
              hidden: true,
            }),
            defineField({
              name: 'title',
              title: 'Title',
              type: 'string',
              description: 'e.g. Vigilance',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'subtitle',
              title: 'Subtitle',
              type: 'string',
              description: 'e.g. Continuous Monitoring',
            }),
            defineField({
              name: 'highlight',
              title: 'Highlight text',
              type: 'string',
              description: 'Small blue uppercase line, e.g. Real-time global monitoring',
            }),
          ],
          preview: {select: {title: 'title', subtitle: 'subtitle'}},
        },
      ],
      validation: (r) => r.min(1).max(4),
    }),
    defineField({
      name: 'approachCtaText',
      title: 'Link text',
      type: 'string',
      group: 'approach',
      initialValue: 'Learn About Our Approach',
      description: 'The → arrow is added automatically.',
    }),
    defineField({
      name: 'approachCtaLink',
      title: 'Link URL',
      type: 'string',
      group: 'approach',
      initialValue: '/about-us',
    }),
    defineField({
      name: 'servicesEyebrow',
      title: 'Small label above the heading',
      type: 'string',
      group: 'services',
      initialValue: 'Our Services',
    }),
    defineField({
      name: 'servicesHeading',
      title: 'Section heading',
      type: 'string',
      group: 'services',
      initialValue: 'Protection built for a borderless digital environment.',
    }),
    defineField({
      name: 'servicesDescription',
      title: 'Section description',
      type: 'text',
      rows: 3,
      group: 'services',
      description: 'Paragraph shown on the right of the heading.',
      initialValue:
        'Explore focused protection services that combine intelligence, technology and decisive enforcement across content, brands and digital rights.',
    }),
    defineField({
      name: 'servicesItems',
      title: 'Service cards',
      type: 'array',
      group: 'services',
      description: 'Shown in a row of cards. Drag to reorder.',
      of: [
        {
          type: 'object',
          name: 'serviceItem',
          title: 'Service',
          fields: [
            defineField({
              name: 'title',
              title: 'Service name',
              type: 'string',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'iconFile',
              title: 'Icon (SVG or PNG)',
              type: 'file',
              options: {accept: 'image/svg+xml,image/png,image/jpeg,image/webp'},
              description: 'Upload an SVG. If left empty, the default icon for this position is used.',
            }),
            defineField({
              name: 'link',
              title: 'Link',
              type: 'string',
              description:
                'Page path on this site (e.g. /services/live-stream-anti-piracy) or a full https:// URL.',
              validation: (r) =>
                r.custom(
                  (v) =>
                    !v ||
                    /^(\/|https?:\/\/)/.test(v) ||
                    'Start with / for a page on this site, or https:// for an external link',
                ),
            }),
          ],
          preview: {select: {title: 'title', subtitle: 'link'}},
        },
      ],
      validation: (r) => r.min(1).max(8),
    }),
    // Added fields for Services Bottom Button
    defineField({
      name: 'buttonLabel',
      title: 'Button text',
      type: 'string',
      group: 'services',
      initialValue: 'Learn About Our Services',
    }),
    defineField({
      name: 'serviceButtonLink',
      title: 'Button link',
      type: 'string',
      group: 'services',
      initialValue: '/service',
    }),
    // ---------- Recent events (Home Page listing; display cards, no detail pages yet) ----------
    defineField({
      name: 'eventsEyebrow',
      title: 'Small label above the heading',
      type: 'string',
      group: 'events',
      initialValue: 'In the field. On the pulse.',
    }),
    defineField({
      name: 'eventsHeadingWhite',
      title: 'Heading (white part)',
      type: 'string',
      group: 'events',
      initialValue: 'Most recent',
    }),
    defineField({
      name: 'eventsHeadingBlue',
      title: 'Heading (blue part)',
      type: 'string',
      group: 'events',
      initialValue: 'events covered.',
    }),
    defineField({
      name: 'eventsDescription',
      title: 'Short text beside the heading',
      type: 'text',
      rows: 2,
      group: 'events',
      initialValue: 'A look at the latest events we’ve helped protect — and what’s coming next.',
    }),
    defineField({
      name: 'events',
      title: 'Events',
      type: 'array',
      group: 'events',
      description:
        'Cards are shown in this order (drag to reorder). Untick “Show on Home Page” to hide a card without deleting it. Up to 6 cards.',
      of: [
        {
          type: 'object',
          name: 'eventCard',
          title: 'Event',
          fields: [
            defineField({
              name: 'show',
              title: 'Show on Home Page',
              type: 'boolean',
              initialValue: true,
            }),
            defineField({
              name: 'status',
              title: 'Status',
              type: 'string',
              description: 'Controls the pill on the image and the card colour.',
              options: {
                list: [
                  {title: 'Recently covered', value: 'recent'},
                  {title: 'Up next', value: 'upnext'},
                ],
                layout: 'radio',
                direction: 'horizontal',
              },
              initialValue: 'recent',
            }),
            defineField({
              name: 'statusLabel',
              title: 'Custom status text (optional)',
              type: 'string',
              description: 'Replaces the pill text, e.g. “This weekend”. Leave empty to use the status name.',
            }),
            defineField({
              name: 'category',
              title: 'Category label',
              type: 'string',
              description: 'Shown over the bottom of the image, e.g. Cricket, Live Sport, Live Event.',
            }),
            defineField({
              name: 'date',
              title: 'Date',
              type: 'date',
              options: {dateFormat: 'D MMMM YYYY'},
            }),
            defineField({
              name: 'title',
              title: 'Title',
              type: 'string',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'description',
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
              name: 'coverageLabel',
              title: 'Bottom label (optional)',
              type: 'string',
              description:
                'Leave empty for the default: “Event Coverage” (recently covered) or “Upcoming Coverage” (up next).',
            }),
          ],
          preview: {
            select: {title: 'title', date: 'date', status: 'status', media: 'image', show: 'show'},
            prepare: ({title, date, status, media, show}) => ({
              title,
              subtitle: [
                show === false ? 'Hidden' : null,
                status === 'upnext' ? 'Up next' : 'Recently covered',
                date,
              ]
                .filter(Boolean)
                .join(' · '),
              media,
            }),
          },
        },
      ],
      validation: (r) => r.max(6),
    }),

    // ---------- Client Speak: testimonials slider ----------
    defineField({
      name: 'testimonialsHeading',
      title: 'Section heading',
      type: 'string',
      group: 'testimonials',
      initialValue: 'Client Speak',
    }),
    defineField({
      name: 'testimonialsSubtitle',
      title: 'Section subtitle',
      type: 'string',
      group: 'testimonials',
      initialValue: 'Testimonials from our clients.',
    }),
    defineField({
      name: 'testimonials',
      title: 'Testimonials',
      type: 'array',
      group: 'testimonials',
      description: 'Shown one at a time in the dark slider card. Drag to reorder.',
      of: [
        {
          type: 'object',
          name: 'testimonial',
          title: 'Testimonial',
          fields: [
            defineField({
              name: 'quote',
              title: 'Quote',
              type: 'text',
              rows: 4,
              description: 'Type the quote without quotation marks – they are added automatically.',
              validation: (r) => [
                r.required(),
                r.max(400).warning('Keep it under about 400 characters so the card stays compact'),
              ],
            }),
            defineField({
              name: 'position',
              title: 'Author position / designation',
              type: 'string',
              description: 'e.g. Head of Legal',
            }),
            defineField({
              name: 'company',
              title: 'Company / organisation',
              type: 'string',
              description: 'Shown in blue capitals, e.g. International Cricket Council',
              validation: (r) => r.required(),
            }),
          ],
          preview: {select: {title: 'company', subtitle: 'quote'}},
        },
      ],
      validation: (r) => r.min(1).max(10),
    }),
    // ---------- Newsletter: "Subscribe to our newsletter" banner ----------
    defineField({
      name: 'newsletterHeading',
      title: 'Heading',
      type: 'string',
      group: 'newsletter',
      initialValue: 'Subscribe to our newsletter',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'newsletterSubtitle',
      title: 'Subtitle',
      type: 'text',
      rows: 3,
      group: 'newsletter',
      initialValue:
        'for the latest insights on IP protection, digital piracy, brand protection as they emerge from the digital matrix.',
    }),
    defineField({
      name: 'newsletterBackgroundType',
      title: 'Background type',
      type: 'string',
      group: 'newsletter',
      options: {
        list: [
          {title: 'Image', value: 'image'},
          {title: 'Video (auto-plays, loops, muted)', value: 'video'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'image',
    }),
    defineField({
      name: 'newsletterBackgroundImage',
      title: 'Background image',
      type: 'image',
      group: 'newsletter',
      options: {hotspot: true},
      description:
        'Used when "Image" is selected. With a video it is also the poster and the fallback if the video fails to load.',
      fields: [defineField({name: 'alt', title: 'Alt text', type: 'string'})],
    }),
    defineField({
      name: 'newsletterBackgroundVideoFile',
      title: 'Background video file (MP4 or WebM)',
      type: 'file',
      group: 'newsletter',
      options: {accept: 'video/mp4,video/webm'},
      description: 'Keep it short and light (ideally under 10 MB, no audio needed).',
      hidden: ({document}) => document?.newsletterBackgroundType !== 'video',
    }),
    defineField({
      name: 'newsletterBackgroundVideoUrl',
      title: 'Or background video URL',
      type: 'url',
      group: 'newsletter',
      description: 'Direct https link to an .mp4 / .webm file. Only used when no video file is uploaded.',
      validation: (r) => r.uri({scheme: ['https']}),
      hidden: ({document}) => document?.newsletterBackgroundType !== 'video',
    }),
    defineField({name: 'seo', title: 'SEO', type: 'seoFields', group: 'seo'}),
  ],
  preview: {prepare: () => ({title: 'Home Page'})},
})