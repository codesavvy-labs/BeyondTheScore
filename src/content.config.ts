import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    image: z.string(),
    alt: z.string(),
    sport: z.enum(['nfl', 'mlb', 'nba']).optional(),
    order: z.number(),
  }),
});

export const collections = { articles };
