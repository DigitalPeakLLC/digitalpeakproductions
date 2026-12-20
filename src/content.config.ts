import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const detailRows = z.array(z.object({
  label: z.string(),
  value: z.union([z.string(), z.array(z.string())]),
  url: z.url().optional(),
})).default([])

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    order: z.number().int(),
    workTitle: z.string(),
    category: z.string(),
    theme: z.string(),
    heroImage: z.string(),
    workThumbnail: z.string(),
    filmPoster: z.string(),
    summary: z.string(),
    bodyVideo: z.string().optional(),
    filmUrl: z.url().optional(),
    filmUploadDate: z.iso.date().optional(),
    filmDuration: z.number().int().positive().optional(),
    thumbnailVideo: z.string().optional(),
    filmCredit: z.object({ text: z.string(), url: z.url() }).optional(),
    filmPlaceholder: z.string().optional(),
    seo: z.object({
      title: z.string(),
      description: z.string(),
      image: z.url(),
      listName: z.string().optional(),
      breadcrumb: z.string().optional(),
      about: z.string().optional(),
    }),
    reel: z.object({ label: z.string(), title: z.string(), description: z.string() }).optional(),
    facts: detailRows,
    credits: detailRows,
    liveUrl: z.url().optional(),
    testimonial: z.object({ author: z.string(), quote: z.string() }).optional(),
    gallery: z.array(z.union([
      z.object({ image: z.string(), alt: z.string(), caption: z.string().optional() }),
      z.object({ theme: z.string(), caption: z.string() }),
    ])).default([]),
  }).refine(project => !project.filmUrl || (project.filmUploadDate && project.filmDuration), {
    message: 'Published films need filmUploadDate and filmDuration in seconds',
  }),
})

const posts = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string(),
    description: z.string(),
    category: z.string(),
    date: z.coerce.date(),
    image: z.string().startsWith('/'),
    alt: z.string(),
    cta: z.object({ label: z.string(), href: z.string() }),
  }),
})

export const collections = { projects, posts }
