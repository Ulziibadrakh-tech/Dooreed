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
  imageURL: '/admin/blocks/hero.svg',
  labels: { singular: 'Opening section / Нүүр хэсэг', plural: 'Opening sections' },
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
  imageURL: '/admin/blocks/practiceGrid.svg',
  labels: { singular: 'Service cards / Үйлчилгээний жагсаалт', plural: 'Service cards' },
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
        { type: 'row', fields: [
          { name: 'href', type: 'text', label: 'Link (optional)' },
          {
            name: 'icon',
            type: 'select',
            label: 'Icon',
            admin: { description: 'Leave empty to choose automatically from the title.' },
            options: [
              { label: 'Trademark', value: 'trademark' },
              { label: 'Search', value: 'search' },
              { label: 'Patent', value: 'patent' },
              { label: 'Utility model', value: 'utility' },
              { label: 'Industrial design', value: 'design' },
              { label: 'Strategy / training', value: 'strategy' },
              { label: 'Copyright', value: 'copyright' },
            ],
          },
        ] },
      ],
    },
  ],
}

export const FactsBlock: Block = {
  slug: 'facts',
  imageURL: '/admin/blocks/facts.svg',
  labels: { singular: 'Key facts / Гол баримтууд', plural: 'Key facts' },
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
  imageURL: '/admin/blocks/profile.svg',
  labels: { singular: 'Person profile / Танилцуулга', plural: 'Person profiles' },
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
  imageURL: '/admin/blocks/latestInsights.svg',
  labels: { singular: 'Latest articles / Сүүлийн нийтлэл', plural: 'Latest articles' },
  fields: [
    { name: 'heading', type: 'text', localized: true },
    { name: 'count', type: 'number', defaultValue: 3, min: 1, max: 12 },
    { name: 'category', type: 'relationship', relationTo: 'categories' },
  ],
}

export const StepsBlock: Block = {
  slug: 'steps',
  imageURL: '/admin/blocks/steps.svg',
  labels: { singular: 'Steps / Алхамууд', plural: 'Steps' },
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
  imageURL: '/admin/blocks/faq.svg',
  labels: { singular: 'Questions and answers / Асуулт, хариулт', plural: 'Questions and answers' },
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
  imageURL: '/admin/blocks/cta.svg',
  labels: { singular: 'Invitation banner / Урилга', plural: 'Invitation banners' },
  fields: [
    { name: 'heading', type: 'text', localized: true, required: true },
    { name: 'text', type: 'textarea', localized: true },
    link('primary', 'Main button'),
    link('secondary', 'Second button'),
  ],
}

export const ContentBlock: Block = {
  slug: 'content',
  imageURL: '/admin/blocks/content.svg',
  labels: { singular: 'Text / Текст', plural: 'Text' },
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
  imageURL: '/admin/blocks/contactForm.svg',
  labels: { singular: 'Contact form / Холбоо барих', plural: 'Contact forms' },
  fields: [
    { name: 'heading', type: 'text', localized: true },
    { name: 'intro', type: 'textarea', localized: true },
  ],
}

export const BookingBlock: Block = {
  slug: 'booking',
  imageURL: '/admin/blocks/booking.svg',
  labels: { singular: 'Appointment booking / Цаг захиалах', plural: 'Appointment booking' },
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
