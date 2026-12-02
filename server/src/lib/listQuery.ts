import { Request } from 'express';

/** Reads ?sort=&order= and only accepts whitelisted sort keys. */
export function parseSort<T extends string>(req: Request, allowed: readonly T[], fallback: T) {
  const sort = allowed.includes(req.query.sort as T) ? (req.query.sort as T) : fallback;
  const order: 'asc' | 'desc' = req.query.order === 'desc' ? 'desc' : 'asc';
  return { sort, order };
}

export const str = (v: unknown): string | undefined =>
  typeof v === 'string' && v.trim() ? v.trim() : undefined;
