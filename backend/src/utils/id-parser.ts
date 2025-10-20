import { z } from 'zod';

export function parseId(id: string) {
  const validatedId = z
    .string()
    .uuid({
      message: 'Invalid job id format. Please provide a valid UUID.',
    })
    .parse(id);
  return validatedId;
}
