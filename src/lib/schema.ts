import { SITE_URL, type Locale } from './site'

export function organizationSchema(s: Record<string, unknown> | null | undefined, locale: Locale) {
  const sameAs = [s?.linkedin, s?.instagram, s?.facebook, s?.medium].filter(Boolean)
  return {
    '@context': 'https://schema.org',
    '@type': ['LegalService', 'Organization'],
    '@id': `${SITE_URL}/#firm`,
    name: (s?.firmName as string) || 'DOOREED LLC',
    alternateName: 'DOOREED',
    url: SITE_URL + '/',
    logo: `${SITE_URL}/logo-512.png`,
    email: (s?.email as string) || 'ip@dooreed.com',
    telephone: (s?.phone as string) || undefined,
    address: s?.address ? { '@type': 'PostalAddress', streetAddress: s.address, addressCountry: 'MN' } : { '@type': 'PostalAddress', addressCountry: 'MN' },
    areaServed: ['MN', 'Worldwide'],
    knowsLanguage: ['en', 'mn'],
    foundingDate: '2018',
    founder: { '@id': `${SITE_URL}/about-dooreed/#founder` },
    knowsAbout: ['Trademark registration', 'Patents', 'Utility models', 'Industrial designs', 'Copyright', 'IP strategy'],
    sameAs: sameAs.length ? sameAs : undefined,
    inLanguage: locale,
  }
}

export const founderSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': `${SITE_URL}/about-dooreed/#founder`,
  name: 'Duurenjargal Sukhbat',
  jobTitle: 'Founder & Licensed Intellectual Property Agent',
  worksFor: { '@id': `${SITE_URL}/#firm` },
  url: `${SITE_URL}/about-dooreed/`,
})

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: SITE_URL + it.path })),
  }
}

export function faqSchema(blocks: { blockType: string; items?: { question: string; answer: string }[] }[] | null | undefined) {
  const qs = (blocks || []).filter((b) => b.blockType === 'faq').flatMap((b) => b.items || [])
  if (!qs.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: qs.map((q) => ({ '@type': 'Question', name: q.question, acceptedAnswer: { '@type': 'Answer', text: q.answer } })),
  }
}
