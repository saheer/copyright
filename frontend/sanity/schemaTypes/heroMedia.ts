import type {FileValue} from 'sanity'
import {defineField} from 'sanity'

// The "Video / Image" hero switch shared by the page schemas (same pattern and field
// names as the Services Page). Add it next to the schema's own hero image field.
export const heroMediaFields = ({
  group,
  imageField,
  defaultType = 'video',
}: {
  group?: string
  imageField: string
  defaultType?: 'video' | 'image'
}) => {
  const inGroup = group ? {group} : {}
  const hideForImage = ({document}: {document?: Record<string, unknown>}) =>
    document?.heroMediaType === 'image'

  return [
    defineField({
      name: 'heroMediaType',
      title: 'Hero background',
      type: 'string',
      ...inGroup,
      description:
        'Video plays muted on a loop behind the heading. The other upload is kept, just not shown. If the chosen media is missing, the other one is shown instead.',
      options: {
        list: [
          {title: 'Video', value: 'video'},
          {title: 'Image', value: 'image'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: defaultType,
      validation: (r) =>
        r
          .custom((value, context) => {
            const doc = context.document as Record<string, {asset?: unknown} | undefined> | undefined
            const hasVideo = !!(doc?.heroVideo?.asset || doc?.heroVideoUrl)
            const hasImage = !!doc?.[imageField]?.asset
            if (value === 'video' && !hasVideo)
              return hasImage
                ? 'No video added yet: the image is shown instead.'
                : 'No video added yet.'
            if (value === 'image' && !hasImage && hasVideo)
              return 'No image added yet: the video is shown instead.'
            return true
          })
          .warning(),
    }),
    defineField({
      name: 'heroVideo',
      title: 'Hero video file',
      type: 'file',
      ...inGroup,
      description:
        'MP4 (H.264) or WebM, muted loop, so no sound is needed. Keep it short (10–20 s), 1080p or lower and under about 10 MB.',
      options: {accept: 'video/mp4,video/webm'},
      hidden: hideForImage,
      validation: (r) =>
        r.custom<FileValue>((value) => {
          const ref = value?.asset?._ref
          return !ref || /-(mp4|webm)$/.test(ref) || 'Upload an MP4 or WebM file.'
        }),
    }),
    defineField({
      name: 'heroVideoUrl',
      title: 'Or hero video URL',
      type: 'url',
      ...inGroup,
      description: 'Direct https link to an .mp4 / .webm file. Only used when no video file is uploaded.',
      validation: (r) => r.uri({scheme: ['https']}),
      hidden: hideForImage,
    }),
    defineField({
      name: 'heroPosterImage',
      title: 'Video poster image (optional)',
      type: 'image',
      ...inGroup,
      options: {hotspot: true},
      description:
        'Shown while the video loads, for visitors who prefer reduced motion, and if the video cannot play. Leave empty to use the hero image.',
      hidden: hideForImage,
    }),
  ]
}
