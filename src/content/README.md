# Adding a case study

Create `src/content/projects/<slug>.md` and add its media to `public/media/`. Use a lowercase, hyphenated filename for a new project. The filename becomes its public URL, so keep existing filenames stable. For example, `island-hotel.md` publishes at `/project/island-hotel`.

## Starter file

Copy this into the new file and replace the example values. The frontmatter below contains all required fields. Use the next available integer for `order` to append the project to the Work grid and next-project sequence. Astro generates the page, navigation, Work card, and sitemap entry.

```markdown
---
title: Island Hotel in Key West
workTitle: Island Hotel
order: 12
category: Hospitality · 2027
theme: l-sun
heroImage: /media/island-hotel-hero.webp
workThumbnail: /media/island-hotel-work.webp
filmPoster: /media/island-hotel-film.webp
summary: A sunrise-to-sunset film following a guest’s first day at Island Hotel.
seo:
  title: Island Hotel Case Study | Digital Peak Productions
  description: How the crew filmed a guest’s first day at Island Hotel in Key West.
  image: https://digitalpeakproductions.com/media/island-hotel-work.webp
---

Open with the client’s brief.

## The shoot

Describe what the crew did and why.

## The result

Describe what the client received.
```

The template supplies the H1 from `title`. Use `##` for story sections. Choose an existing theme such as `l-sun`, `l-sea`, or `l-studio`. Assign the three images independently: `heroImage` fills the header, `workThumbnail` appears on Work and in selected reels, and `filmPoster` provides the video thumbnail and player background. Local asset paths start at `/media/` or `/images/`. The SEO share image needs an absolute URL.

## Optional content

| Field | What to supply |
| --- | --- |
| `filmUploadDate`, `filmDuration` | Required with `filmUrl`. Use the original upload date in quotes (YYYY-MM-DD) and the duration in whole seconds from Vimeo. |
| `filmUrl`, `filmCredit` | A player embed URL, such as `https://player.vimeo.com/video/123456789?autoplay=1&dnt=1`. A linked credit takes `{ text, url }`. |
| `facts`, `credits` | Each is a list of sidebar rows with `label`, `value`, and an optional `url`. A value may be a string or a list of strings for deliverables. Quote numeric text such as `"2027"`. |
| `bodyVideo`, `testimonial`, `gallery` | These follow the story in that order. Supply a video path, a quote with `{ author, quote }`, or a list of images with `{ image, alt }`. |
| `liveUrl`, `thumbnailVideo` | External destination for “See the content live”, or a quoted Vimeo ID for a moving Work/reel thumbnail. |
| `seo.breadcrumb`, `seo.listName`, `seo.about` | Optional overrides for the breadcrumb label, name in the Work page description, and structured-data summary. |

**To feature the project in a reel**, add `reel: { label, title, description }` to its frontmatter with the actual display copy. Then add `{ id: 'island-hotel' }` to the `ProjectReel` picks in [the homepage](../pages/index.astro) or [the Christmas page](../pages/christmas.astro). Pick order is display order.

**Verify** with `npm run build`, then open the project and `/work` locally. Check all three images, film playback if supplied, and the next-project link. See the [collection schema](../content.config.ts) for field definitions and [an existing project](projects/hyatt.md) for a complete example.
