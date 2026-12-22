import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  // Type-check frontmatter using a schema
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // Enforce real summaries: min 50 chars to avoid placeholders
      description: z.string().min(50),
      // Transform string to Date object
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      heroImage: z.union([image(), z.string()]).optional(),
      tags: z.array(z.string()).nonempty(), // Enforce at least one tag
      category: z.enum(['Data Engineering', 'Bioinformatics', 'Security', 'Automation', 'Cloud']),
    }),
});

const stories = defineCollection({
  loader: glob({ base: './src/content/stories', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().optional(),
      pubDate: z.coerce.date(),
      location: z.string().optional(),
      era: z.string().optional(),
      heroImage: z.union([image(), z.string()]).optional(),
    }),
});

export const collections = { blog, stories };
