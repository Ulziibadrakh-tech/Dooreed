import type { Block, Field } from 'payload'

const link = (name: string, label: string): Field => ({
  name,
  type: 'group',
  label,
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text', localized: true },
        { name: 'href', type: 'text', admin: { description: 'Internal path like /contact/ or a full URL.' } },
      ],
    },
  ],
})

export const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: 'Opening section', plural: 'Opening sections' },
  imageURL: undefined,
  fields: [
    {
      name: 'variant',
      type: 'select',
      defaultValue: 'large',
      options: [
        { label: 'Large (home page)', value: 'large' },
        { label: 'Page heading', value: 'compact' },
      ],
    },
    { name: 'eyebrow', type: 'text', localized: true, admin: { description: 'Small line above the heading.' } },
    { name: 'heading', type: 'text', localized: true, required: true, admin: { description: 'The main H1 heading of the page.' } },
    { name: 'intro', type: 'textarea', localized: true },
    link('primary', 'Main button'),
    link('secondary', 'Second button'),
    { name: 'image', type: 'upload', relationTo: 'media' },
  ],
}

export const PracticeGridBlock: Block = {
  slug: 'practiceGrid',
  labels: { singular: 'Numbered grid', plural: 'Numbered grids' },
  fields: [
    { name: 'heading', type: 'text', localized: true },
    { name: 'intro', type: 'textarea', localized: true },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true },
        { name: 'href', type: 'text' },
      ],
    },
  ],
}

export const FactsBlock: Block = {
  slug: 'facts',
  labels: { singular: 'Key facts', plural: 'Key facts' },
  fields: [
    { name: 'heading', type: 'text', localized: true },
    { name: 'intro', type: 'textarea', localized: true },
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'value', type: 'text', localized: true, required: true, admin: { description: 'e.g. 13 years' } },
        { name: 'label', type: 'text', localized: true, required: true },
      ],
    },
  ],
}

export const ProfileBlock: Block = {
  slug: 'profile',
  labels: { singular: 'Person profile', plural: 'Person profiles' },
  fields: [
    { name: 'heading', type: 'text', localized: true },
    { name: 'name', type: 'text', required: true, localized: true },
    { name: 'role', type: 'text', localized: true },
    { name: 'bio', type: 'richText', localized: true },
    { name: 'image', type: 'upload', relationTo: 'media' },
    link('link', 'Button'),
  ],
}

export const LatestInsightsBlock: Block = {
  slug: 'latestInsights',
  labels: { singular: 'Latest articles', plural: 'Latest articles' },
  fields: [
    { name: 'heading', type: 'text', localized: true },
    { name: 'count', type: 'number', defaultValue: 3, min: 1, max: 12 },
    { name: 'category', type: 'relationship', relationTo: 'categories' },
  ],
}

export const StepsBlock: Block = {
  slug: 'steps',
  labels: { singular: 'Steps', plural: 'Steps' },
  fields: [
    { name: 'heading', type: 'text', localized: true },
    { name: 'intro', type: 'textarea', localized: true },
    {
      name: 'steps',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true },
      ],
    },
  ],
}

export const FAQBlock: Block = {
  slug: 'faq',
  labels: { singular: 'Questions and answers', plural: 'Questions and answers' },
  fields: [
    { name: 'heading', type: 'text', localized: true },
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'question', type: 'text', localized: true, required: true },
        { name: 'answer', type: 'textarea', localized: true, required: true },
      ],
    },
  ],
}

export const CTABlock: Block = {
  slug: 'cta',
  labels: { singular: 'Invitation', plural: 'Invitations' },
  fields: [
    { name: 'heading', type: 'text', localized: true, required: true },
    { name: 'text', type: 'textarea', localized: true },
    link('primary', 'Main button'),
    link('secondary', 'Second button'),
  ],
}

export const ContentBlock: Block = {
  slug: 'content',
  labels: { singular: 'Text', plural: 'Text' },
  fields: [
    { name: 'heading', type: 'text', localized: true },
    { name: 'body', type: 'richText', localized: true },
    {
      name: 'width',
      type: 'select',
      defaultValue: 'reading',
      options: [
        { label: 'Reading width', value: 'reading' },
        { label: 'Full width', value: 'wide' },
      ],
    },
  ],
}

export const ContactFormBlock: Block = {
  slug: 'contactForm',
  labels: { singular: 'Contact form', plural: 'Contact forms' },
  fields: [
    { name: 'heading', type: 'text', localized: true },
    { name: 'intro', type: 'textarea', localized: true },
  ],
}

export const BookingBlock: Block = {
  slug: 'booking',
  labels: { singular: 'Appointment booking', plural: 'Appointment booking' },
  fields: [
    { name: 'heading', type: 'text', localized: true },
    { name: 'intro', type: 'textarea', localized: true },
  ],
}

export const pageBlocks: Block[] = [
  HeroBlock,
  PracticeGridBlock,
  FactsBlock,
  ProfileBlock,
  ContentBlock,
  StepsBlock,
  FAQBlock,
  LatestInsightsBlock,
  CTABlock,
  ContactFormBlock,
  BookingBlock,
]
