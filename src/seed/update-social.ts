/* Adds the social media links to Firm details. Safe to run more than once. */
import { getPayload } from 'payload'
import config from '@payload-config'

const payload = await getPayload({ config })
await payload.updateGlobal({
  slug: 'settings',
  data: {
    linkedin: 'https://www.linkedin.com/company/dooreed-ip/',
    instagram: 'https://www.instagram.com/dooreed_ip/',
    facebook: 'https://www.facebook.com/dooreed',
  } as never,
})
console.log('Social links saved.')
process.exit(0)
