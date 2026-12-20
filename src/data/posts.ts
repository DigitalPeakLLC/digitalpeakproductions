import { getCollection } from 'astro:content'

export async function getPosts() {
  const posts = await getCollection('posts')
  return posts
    .map(({ id, data, body = '' }) => {
      const words = body.replace(/<[^>]+>/g, '').split(/\s+/).length
      return { id, ...data, href: `/${id}`, minutes: Math.max(1, Math.round(words / 200)) }
    })
    .sort((a, b) => b.date.valueOf() - a.date.valueOf() || a.id.localeCompare(b.id))
}
