import { defineCollection, z } from 'astro:content';

const experience = defineCollection({
  type: 'content',
  schema: z.object({
    company: z.string(),
    role: z.string(),
    startDate: z.string(),
    endDate: z.string().optional(),
    location: z.string(),
    order: z.number(),
    highlights: z.array(z.string()),
  }),
});

const projects = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    techStack: z.array(z.string()),
    link: z.string().optional(),
    github: z.string().optional(),
    featured: z.boolean().default(false),
    order: z.number(),
  }),
});

const achievements = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    year: z.string(),
    order: z.number(),
  }),
});

const engineering = defineCollection({
  type: 'content',
  schema: z.object({
    number: z.number().int().positive(),
    title: z.string(),
    topic: z.string(),
    intro: z.string(),
    summary: z.string(),
    challenge: z.string(),
    instructions: z.string(),
    secondTitle: z.string(),
    secondIntro: z.string(),
    takeaway: z.string(),
    demo: z.enum(['ngrams', 'tools', 'depth', 'judge', 'mango', 'codes', 'voice', 'signal', 'dogs']),
    area: z.enum(['AI', 'Machine learning', 'Generative AI', 'Agentic AI']),
    teaser: z.string().trim().min(1).max(170).optional(),
    status: z.enum(['draft', 'announced', 'scheduled', 'published']).default('draft'),
    date: z.string().datetime({ offset: true }),
    sources: z.array(z.object({
      title: z.string(),
      url: z.string().url().startsWith('https://'),
      note: z.string(),
    })).min(1),
  }),
});

export const collections = {
  engineering,
  experience,
  projects,
  achievements,
};
