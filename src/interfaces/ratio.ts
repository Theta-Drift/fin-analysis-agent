import { z } from 'zod';

export const ratioSchema = z.object({
  symbol: z.string(),
  data: z.record(z.string(), z.number()),
});

export const ratioJsonSchema = z.toJSONSchema(ratioSchema, { io: 'input' });

export type Ratio = z.infer<typeof ratioSchema>;
