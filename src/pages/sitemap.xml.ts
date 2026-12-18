import type { APIRoute } from 'astro'
import { getProjects } from '../data/projects'

export const GET: APIRoute = async ({ site }) => {
  const projects = await getProjects()
  const paths = [
    '/',
    '/hospitality',
    '/transport',
    '/watersports',
    '/realestate',
    '/weddings',
    '/website',
    '/about-us',
    '/work',
    '/blog',
    '/privacy',
    ...projects.map(({ id }) => `/project/${id}`),
    '/video-production-florida-keys-guide',
    '/showcasing-experiences-not-amenities-video',
    '/video-roi-hospitality-measuring-bookings',
    '/beyond-the-drone-shot-storytelling-techniques-that-sell-the-resort-experience',
    '/wedding-videographer-florida-keys',
    '/wedding-film-locations-florida-keys',
    '/real-estate-content-preparation-checklist',
    '/drone-filming-florida-keys-video-production',
    '/underwater-video-production-for-key-west-resorts-and-hotels-5-reasons-why-it-works',
    '/commercial-video-production-florida-keys',
  ]
  const urls = paths.map(path => `<url><loc>${new URL(path, site).href}</loc></url>`)
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`, { headers: { 'Content-Type': 'application/xml' } })
}
