import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Mục để trống trong YAML ("date:") thành null; coi như chưa điền.
// Chữ tự do, gõ số trần (rating: 5) cũng nhận.
const text = z.union([z.string(), z.number()]).nullish().transform((v) => String(v ?? '').trim() || undefined);
const list = <T extends z.ZodType>(item: T) => z.array(item).nullish().transform((v) => v ?? []);
// YAML đọc 2026-12-31 thành ngày, còn "2026-12-31" có ngoặc kép thành chữ; nhận cả hai.
const day = z.union([z.date(), z.iso.date().transform((v) => new Date(v))], {
  error: 'Ngày phải có dạng 2026-12-31, hoặc để trống.',
});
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
      date: day.nullish(),
      cost: text,
      rating: text,
      gear: list(z.string()),
      places: list(z.object({ name: z.string(), maps: link.nullish(), note: text })),
      videos: list(z.object({ title: text, url: link })),
    })
    .strict(),
});

export const collections = { sports };
