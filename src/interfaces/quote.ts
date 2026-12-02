import { z } from 'zod';

export const quoteSchema = z.object({
  symbol: z.string(),
  price: z.number().nullable(),
  fetchedAt: z.string(),
});

export const quotesBySymbolSchema = z.record(z.string(), quoteSchema);

export const quoteJsonSchema = z.toJSONSchema(quoteSchema, { io: 'input' });

export type Quote = z.infer<typeof quoteSchema>;
