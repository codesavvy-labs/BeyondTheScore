import { defineCollection, reference } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const httpsUrl = z.url({ protocol: /^https$/ });
const authors = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/authors' }),
  schema: ({ image }) => z.object({
    byline: z.string().min(1),
    publication: z.string().min(1),
    url: httpsUrl,
    logo: z.union([z.literal('masthead.png'), image()]),
    alt: z.string().min(1),
  }),
});

const articleFields = {
  title: z.string().min(1),
  summary: z.string().min(1),
  alt: z.string().min(1),
  order: z.number(),
};
const sport = z.enum(['nfl', 'mlb', 'nba']);

const articles = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/articles' }),
  schema: ({ image }) => z.union([
    z.object({
      ...articleFields,
      image: z.union([z.literal('featured.png'), image()]),
      sport,
      category: z.string().min(1),
      author: reference('authors'),
      published: z.iso.date(),
      updated: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional(),
      original: z.literal(true).optional(),
      source: httpsUrl.optional(),
      series: z.string().min(1).optional(),
    }).strict().refine(data => data.original ? !data.source : !!data.source, {
      message: 'Supply an HTTPS source for syndicated articles only',
    }),
    z.object({
      ...articleFields,
      image: z.string().regex(/^[\w-]+\.(png|jpe?g|webp)$/),
      sport: sport.optional(),
      author: z.undefined().optional(),
    }).strict(),
  ]),
});

export const collections = { articles, authors };
