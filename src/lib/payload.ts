import { Context } from 'hono';
import z from 'zod';

export default async <T extends z.ZodObject>(c: Context, schema: T) => {
  const json = await c.req.json();
  const parsed = schema.safeParse(json);

  if (!parsed.success) {
    throw parsed.error;
  }

  return parsed.data;
};
