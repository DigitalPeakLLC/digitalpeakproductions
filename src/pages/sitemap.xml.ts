import type { APIRoute } from 'astro'
import { getPosts } from '../data/posts'
import { getProjects } from '../data/projects'

export const GET: APIRoute = async ({ site }) => {
  const projects = await getProjects()
  const pages = import.meta.glob('./**/*.astro', { query: '?raw', import: 'default', eager: true })
  const paths = Object.entries(pages)
    .filter(([file, source]) => !file.includes('[') && !/name=["']robots["'][^>]*noindex/i.test(String(source)))
    .map(([file]) => file.slice(1).replace(/(\/index)?\.astro$/, '') || '/')
  paths.push(...projects.map(({ id }) => `/project/${id}`))
  paths.push(...(await getPosts()).map(({ href }) => href))
  const urls = paths.map(path => `<url><loc>${new URL(path, site).href}</loc></url>`)
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`, { headers: { 'Content-Type': 'application/xml' } })
}
