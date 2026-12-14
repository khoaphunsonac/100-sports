import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Mục để trống trong YAML ("date:") thành null; coi như chưa điền.
const text = z.string().nullish().transform((v) => v?.trim() || undefined);
const list = <T extends z.ZodType>(item: T) => z.array(item).nullish().transform((v) => v ?? []);
const link = z.url({ protocol: /^https?$/ });

const sports = defineCollection({
  loader: glob({
    base: './sports',
    pattern: '[0-9][0-9][0-9]-*/index.md',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: z
    .object({
      name: z.string().min(1),
      category: text,
      icon: text,
      description: text,
      tip: text,
      status: z.enum(['du-dinh', 'da-hen', 'da-choi']),
      date: z.date().nullish(),
      cost: text,
      rating: z.number().min(1).max(5).nullish(),
      gear: list(z.string()),
      places: list(z.object({ name: z.string(), maps: link.nullish(), note: text })),
      videos: list(z.object({ title: text, url: link })),
    })
    .strict(),
});

export const collections = { sports };
