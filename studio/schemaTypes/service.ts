import type {FileValue} from 'sanity'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {createElement} from 'react'
import {InlineSvgPreviewItem} from '@focus-reactive/sanity-plugin-inline-svg-input'
const altField = defineField({name: 'alt', title: 'Alt text', type: 'string'})

const imageWithAlt = (name: string, title: string, group?: string, description?: string) =>
  defineField({
    name,
    title,
    type: 'image',
    // Fields nested inside an array item must NOT set a group: only the
    // document declares groups.
    ...(group ? {group} : {}),
    description,
    options: {hotspot: true},
    fields: [altField],
  })

// "Image | Video" switch + MP4/WebM upload, shared by the card and the page hero.
// Existing documents have no value yet and are treated as "image".
const mediaTypeField = (name: string, title: string, group: string, description: string) =>
  defineField({
    name,
    title,
    type: 'string',
    group,
    description,
    options: {
      list: [
        {title: 'Image', value: 'image'},
        {title: 'Video', value: 'video'},
      ],
      layout: 'radio',
      direction: 'horizontal',
    },
    initialValue: 'image',
  })

const videoFileField = (
  name: string,
  typeField: string,
  title: string,
  group: string,
  description: string,
) =>
  defineField({
    name,
    title,
    type: 'file',
    group,
    description,
    options: {accept: 'video/mp4,video/webm'},
    hidden: ({document}) => document?.[typeField] !== 'video',
    validation: (r) =>
      r.custom<FileValue>((value, context) => {
        const type = (context.document as Record<string, unknown> | undefined)?.[typeField]
        if (type !== 'video') return true
        return value?.asset ? true : 'Upload a video (or switch the media type back to Image).'
      }),
  })

// Small line icon (uploaded). Without one, the site shows a neutral default icon.
const iconField = defineField({
  name: 'icon',
  title: 'Icon (SVG)',
  type: 'inlineSvg',
  description:
    'Choose an .svg file. It is stored inside the document, with no image upload or CDN. Leave empty for the default icon.',
})

// Reusable "list of objects" field
const objectList = (
  name: string,
  title: string,
  group: string,
  memberName: string,
  fields: any[],
  previewSelect: Record<string, string>,
  description?: string,
  svgPreview = false,
) =>
  defineField({
    name,
    title,
    type: 'array',
    group,
    description,
    of: [
      defineArrayMember({
        name: memberName,
        type: 'object',
        fields,
        preview: {select: previewSelect},
        ...(svgPreview
          ? {
              components: {
                preview: (p: any) =>
                  createElement(InlineSvgPreviewItem, {
                    icon: p.icon,
                    title: p.title,
                    subtitle: p.subtitle,
                  }),
              },
            }
          : {}),
      }),
    ],
  })

const titleField = defineField({
  name: 'title',
  title: 'Title',
  type: 'string',
  validation: (r) => r.required(),
})
const descField = (rows = 3) =>
  defineField({name: 'description', title: 'Description', type: 'text', rows})

// One document per service: feeds the /services cards, the header dropdown and the
// full /services/<slug> detail page.
// A field that is no longer shown on the service page
const legacyField = (field: any) => ({
  ...field,
  initialValue: undefined,
  readOnly: true,
  hidden: ({value}: {value?: unknown}) => value === undefined,
  deprecated: {reason: 'Moved to Services Page. Edit it there.'},
})

export default defineType({
  name: 'service',
  title: 'Service',
  type: 'document',
  groups: [
    {name: 'card', title: '1 · Card & Menu', default: true},
    {name: 'hero', title: '2 · Page hero'},
    {name: 'keyFeatures', title: '3 · Key Features (tabs)'},
    {name: 'why', title: '4 · Why do you need…'},
    {name: 'protect', title: '5 · What we protect'},
    {name: 'benefits', title: '6 · Benefits'},
    {name: 'cta', title: '7 · Call to action'},
    {name: 'cover', title: 'Moved: What we cover'},
    {name: 'whyChoose', title: 'Moved: Why Choose'},
    {name: 'faq', title: 'Moved: FAQ'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    // ---------- 1 · Card, menu and basics ----------
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'card',
      description:
        'Short title used in the header menu and as the page heading, e.g. “Live”. The full title for the /services card goes in “Card / Hub title” below.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug (page address)',
      type: 'slug',
      group: 'card',
      description: 'The page will live at /services/<slug>.',
      options: {source: 'title', maxLength: 96},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'order',
      title: 'Display order',
      type: 'number',
      group: 'card',
      description: '1 = first. Controls the order on /services and in the header menu.',
      initialValue: 1,
      validation: (r) => r.required().integer().min(1),
    }),
    {
      ...imageWithAlt(
        'image',
        'Featured image',
        'card',
        'Used on the /services card, in the header dropdown and as the page hero image unless a separate hero image is set. Also the fallback picture whenever a video is selected below.',
      ),
      validation: (r: any) => r.required(),
    },
    mediaTypeField(
      'cardMediaType',
      'Card media',
      'card',
      'What the /services card shows. Image: the Featured image. Video: the picture first, and the video plays while a visitor hovers over the card (or taps it on a phone). The other upload is kept, just not shown.',
    ),
    videoFileField(
      'cardVideo',
      'cardMediaType',
      'Card video',
      'card',
      'MP4 (H.264) or WebM. Plays muted and looped, so no sound is needed. Keep it short (5-15 s), 1080p or lower and under about 5 MB.',
    ),
    {
      ...imageWithAlt(
        'cardPosterImage',
        'Card video poster image (optional)',
        'card',
        'Shown before the video plays and for visitors who prefer reduced motion. If empty, the Featured image is used.',
      ),
      hidden: ({document}: {document?: Record<string, unknown>}) =>
        document?.cardMediaType !== 'video',
    },
    defineField({
      name: 'menuLabel',
      title: 'Short menu label (optional)',
      type: 'string',
      group: 'card',
      description:
        'The label above the picture in the header dropdown, e.g. “Live” or “Brand”. Leave empty to show the full title.',
    }),
    imageWithAlt(
      'menuImage',
      'Header menu image (optional)',
      'card',
      'Tall picture (4:5, portrait) for the header dropdown. If empty, the card video poster (when the card is a video) or the Featured image is used.',
    ),
    defineField({
      name: 'hubTitle',
      title: 'Card / Hub title',
      type: 'string',
      group: 'card',
      description:
        'The full title on the /services card, e.g. “Live Stream Anti-Piracy Protection”. Leave empty to use the Title above. The header menu and the service page keep using the short Title.',
      validation: (r) => r.max(120),
    }),
    defineField({
      name: 'shortDescription',
      title: 'Short description',
      type: 'text',
      rows: 3,
      group: 'card',
      description: 'Shown on the /services card and used as the page subtitle if no hero subtitle is set.',
      validation: (r) => r.required().max(320),
    }),
    defineField({
      name: 'features',
      title: 'Features (bullet list)',
      type: 'array',
      group: 'card',
      description:
        'The bullet list on the /services card AND the inline feature tags in the hero of the detail page. Drag to reorder.',
      of: [defineArrayMember({type: 'string'})],
    }),

    defineField({
      name: 'ctaLabel',
      title: 'Card button text',
      type: 'string',
      group: 'card',
      placeholder: 'Explore Solution',
      description:
        'The link under the bullet list on the /services card. Leave empty for “Explore Solution”. (This is not the banner button further down the page.)',
      validation: (r) => r.max(40),
    }),
    defineField({
      name: 'ctaHref',
      title: 'Card button link',
      type: 'string',
      group: 'card',
      placeholder: '/services/…',
      description:
        'A page on this site (start with /, e.g. /services/brand-protection or /contact-us) or a full https:// link (opens in a new tab). Leave empty to open this service’s own page.',
      validation: (r) =>
        r.custom((value) => {
          const v = typeof value === 'string' ? value.trim() : ''
          return !v || /^\/(?!\/)/.test(v) || /^https?:\/\//i.test(v)
            ? true
            : 'Start with / for a page on this site (e.g. /contact-us), or use a full https:// link.'
        }),
    }),

    // ---------- 2 · Page hero ----------
    defineField({
      name: 'heroShortTitle',
      title: 'Banner short name',
      type: 'string',
      group: 'hero',
      description:
        'The big word in capitals at the bottom of the banner, e.g. “Live”, “Video”, “Brand”, “Investigations”. Leave empty to use the Short menu label, then the service title.',
    }),
    defineField({
      name: 'heroCaption',
      title: 'Banner caption',
      type: 'text',
      rows: 3,
      group: 'hero',
      description:
        'The paragraph beside the short name. Leave empty to use the Hero subtitle, then the short description.',
    }),
    defineField({
      name: 'heroTitleWhite',
      title: 'Page heading (first part)',
      type: 'string',
      group: 'hero',
      description:
        'The full page heading, e.g. "Live Stream Anti-Piracy". It is not shown in the banner; search engines and screen readers read it as the page title. Leave both parts empty to use the service title.',
    }),
    defineField({
      name: 'heroTitleBlue',
      title: 'Page heading (second part)',
      type: 'string',
      group: 'hero',
      description: 'e.g. "Protection". Read together with the first part (not shown in the banner).',
    }),
    defineField({
      name: 'heroSubtitle',
      title: 'Hero subtitle',
      type: 'text',
      rows: 2,
      group: 'hero',
      description:
        'Used as the banner caption when the Banner caption above is empty. Leave empty to use the short description.',
    }),
    mediaTypeField(
      'heroMediaType',
      'Hero media',
      'hero',
      'What fills the banner at the top of the service page. Image: the hero image below (or the Featured image). Video: a muted looping video behind the short name and caption. The other upload is kept, just not shown.',
    ),
    imageWithAlt(
      'heroImage',
      'Hero background image (optional)',
      'hero',
      'A navy tint is added automatically. Leave empty to reuse the featured image. Also the fallback picture whenever a video is selected.',
    ),
    videoFileField(
      'heroVideo',
      'heroMediaType',
      'Hero video',
      'hero',
      'MP4 (H.264) or WebM. Plays muted and looped behind the short name and caption, so no sound is needed. Keep it short (10-20 s), 1080p or lower and under about 10 MB.',
    ),
    {
      ...imageWithAlt(
        'heroPosterImage',
        'Hero video poster image (optional)',
        'hero',
        'Shown while the video loads and for visitors who prefer reduced motion. If empty, the Hero background image (or Featured image) is used.',
      ),
      hidden: ({document}: {document?: Record<string, unknown>}) =>
        document?.heroMediaType !== 'video',
    },

    // ---------- 3 · Key Features (tabs) ----------
    defineField({
      name: 'keyFeaturesHeading',
      title: 'Section heading',
      type: 'string',
      group: 'keyFeatures',
      initialValue: 'Key Features',
    }),
    defineField({
      name: 'keyFeaturesIntro',
      title: 'Intro text (right of the heading)',
      type: 'text',
      rows: 2,
      group: 'keyFeatures',
    }),
    objectList(
      'keyFeatures',
      'Tabs',
      'keyFeatures',
      'keyFeature',
      [
        defineField({
          name: 'tabLabel',
          title: 'Tab label',
          type: 'string',
          description: 'Also shown as the small label above the title, e.g. "24/7 Monitoring".',
          validation: (r) => r.required(),
        }),
        titleField,
        descField(4),
        imageWithAlt('image', 'Image'), // no group: nested fields can't use document groups
      ],
      {title: 'tabLabel', subtitle: 'title', media: 'image'},
      '3 tabs fit best. Drag to reorder.',
    ),

    // ---------- 4 · Why do you need… ----------
    defineField({
      name: 'whyHeading',
      title: 'Heading',
      type: 'string',
      group: 'why',
      description: 'Leave empty for "Why do you need <service title>?".',
    }),
    defineField({name: 'whyText', title: 'Text', type: 'text', rows: 4, group: 'why'}),
    defineField({
      name: 'whyPoints',
      title: 'Critical points (bullets)',
      type: 'array',
      group: 'why',
      of: [defineArrayMember({type: 'string'})],
    }),
    imageWithAlt('whyImage', 'Image', 'why'),

    // ---------- 5 · What we protect ----------
    defineField({
      name: 'protectHeading',
      title: 'Section heading',
      type: 'string',
      group: 'protect',
      initialValue: 'What we protect',
    }),
    objectList(
      'protectItems',
      'Cards',
      'protect',
      'protectItem',
      [titleField, descField(3), imageWithAlt('image', 'Image')], // no group here either
      {title: 'title', subtitle: 'description', media: 'image'},
      'Image cards, 4 per row.',
    ),

    // ---------- 6 · Benefits ----------
    defineField({
      name: 'benefitsHeading',
      title: 'Section heading',
      type: 'string',
      group: 'benefits',
      description: 'Leave empty for "How does <service title> benefit your brand?".',
    }),
    objectList(
      'benefits',
      'Benefit cards',
      'benefits',
      'benefit',
      [iconField, titleField, descField(3)],
      {icon: 'icon', title: 'title', subtitle: 'description'},
      'Dark cards, 4 per row.',
      true,
    ),

    // ---------- 8 · Call to action ----------
    defineField({
      name: 'ctaEyebrow',
      title: 'Small label',
      type: 'string',
      group: 'cta',
      initialValue: "Let's talk",
    }),
    defineField({
      name: 'ctaHeading',
      title: 'Heading',
      type: 'string',
      group: 'cta',
      initialValue: 'Learn more about our services and pricing.',
    }),
    defineField({
      name: 'ctaText',
      title: 'Text',
      type: 'text',
      rows: 2,
      group: 'cta',
      initialValue:
        'Talk to our team to understand the right protection approach for your content and rights.',
    }),
    defineField({
      name: 'ctaButtonLabel',
      title: 'Button text',
      type: 'string',
      group: 'cta',
      initialValue: 'Get in touch',
    }),
    defineField({
      name: 'ctaLink',
      title: 'Button link',
      type: 'string',
      group: 'cta',
      description: 'A page on this site (e.g. /contact-us) or a full https:// link.',
      initialValue: '/contact-us',
      validation: (r) =>
        r.custom(
          (v) =>
            !v || /^(\/|https?:\/\/)/.test(v) || 'Start with / for a page on this site, or https://',
        ),
    }),
    // Moved to Services Page. Kept read-only so existing content is not lost
    // and can still be used as a fallback on /services.
    ...[
    // ---------- 7 · What we cover ----------
    defineField({
      name: 'coverHeading',
      title: 'Section heading',
      type: 'string',
      group: 'cover',
    }),
    defineField({
      name: 'coverIntro',
      title: 'Intro text (right of the heading)',
      type: 'text',
      rows: 2,
      group: 'cover',
    }),
    objectList(
      'coverItems',
      'Items',
      'cover',
      'coverItem',
      [
        iconField,
        titleField,
        defineField({
          name: 'description',
          title: 'Description (optional)',
          type: 'text',
          rows: 2,
        }),
      ],
      {icon: 'icon', title: 'title', subtitle: 'description'},
      'Icon cards, 4 per row (8 fills two rows).',
      true,
    ),

        // ---------- 9 · Why Choose (optional: overrides the shared list) ----------
    defineField({
      name: 'whyChooseHeading',
      title: 'Heading (optional)',
      type: 'string',
      group: 'whyChoose',
      description: 'Leave empty to use the shared heading from Services Page.',
    }),
    objectList(
      'whyChooseItems',
      'Strengths (optional)',
      'whyChoose',
      'strength',
      [iconField, titleField, descField(2)],
      {icon: 'icon', title: 'title', subtitle: 'description'},
      'Leave EMPTY to show the shared list from Services Page. Fill it only to show different strengths on this service.',
      true, // inline-SVG preview: use the same last two arguments as your "Benefit cards" list
    ),
    // ---------- 9 · FAQ ----------
    defineField({
      name: 'faqHeading',
      title: 'Section heading',
      type: 'string',
      group: 'faq',
    }),
    objectList(
      'faqs',
      'Questions',
      'faq',
      'faq',
      [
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
          rows: 4,
          validation: (r) => r.required(),
        }),
      ],
      {title: 'question', subtitle: 'answer'},
      'The first question opens by default. Drag to reorder.',
    ),
    ].map(legacyField),

    defineField({name: 'seo', title: 'SEO', type: 'seoFields', group: 'seo'}),
  ],
  orderings: [
    {title: 'Display order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'title', subtitle: 'slug.current', media: 'image'},
  },
})