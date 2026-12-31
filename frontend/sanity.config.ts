'use client'

import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './sanity/schemaTypes'
import {inlineSvgInput} from '@focus-reactive/sanity-plugin-inline-svg-input'

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'f27m5879'
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'

// Singletons: one document each, fixed ID, no create/delete.
const singletons = [
  'home',
  'digitalFootprintPage',
  'contact',
  'footer',
  'about',
  'servicesPage',
  'ourTechnology',
  'digestPage',
  'faqPage',
  'careersPage',
]

export default defineConfig({
  name: 'default',
  title: 'copyright',
  basePath: '/studio',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .title('Home Page')
              .id('home')
              .child(S.document().schemaType('home').documentId('home')),
            
            S.listItem()
              .title('About Us')
              .id('about')
              .child(S.document().schemaType('about').documentId('about')),
              
            S.listItem()
              .title('Our Technology')
              .id('ourTechnology')
              .child(S.document().schemaType('ourTechnology').documentId('ourTechnology')),

            S.listItem()
              .title('Services Page')
              .id('servicesPage')
              .child(S.document().schemaType('servicesPage').documentId('servicesPage')),
            S.documentTypeListItem('service').title('Services (the 5 solutions)'),

            S.listItem()
              .title('Digital Footprint Page')
              .id('digitalFootprintPage')
              .child(
                S.document().schemaType('digitalFootprintPage').documentId('digitalFootprintPage'),
              ),
            S.listItem()
              .title('Contact Us')
              .id('contact')
              .child(S.document().schemaType('contact').documentId('contact')),
            S.listItem()
              .title('Copyright & Account Suspension FAQs')
              .id('faqPage')
              .child(S.document().schemaType('faqPage').documentId('faqPage')),
            S.listItem()
              .title('Careers Page')
              .id('careersPage')
              .child(S.document().schemaType('careersPage').documentId('careersPage')),
            S.documentTypeListItem('jobOpening').title('Open Positions'),
            S.documentTypeListItem('jobLocation').title('Job Locations'),
            S.divider(),
            S.listItem()
              .title('Footer (all pages)')
              .id('footer')
              .child(S.document().schemaType('footer').documentId('footer')),
            S.divider(),
            // Blog posts (many documents, so a normal list instead of a singleton)
            S.listItem()
              .title('Digital Digest Page (SEO)')
              .id('digestPage')
              .child(S.document().schemaType('digestPage').documentId('digestPage')),
            S.documentTypeListItem('post').title('Digital Digest posts'),
            S.documentTypeListItem('recentEvent').title('Recent Events'),
          ]),
    }),
    visionTool(),
    inlineSvgInput(),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({schemaType}) => !singletons.includes(schemaType)),
  },
  document: {
    actions: (input, context) =>
      singletons.includes(context.schemaType)
        ? input.filter(({action}) => action && ['publish', 'discardChanges', 'restore'].includes(action))
        : input,
  },
})