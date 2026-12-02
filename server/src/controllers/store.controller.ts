import { Prisma } from '@prisma/client';
import { HttpError } from '../lib/httpError';
import { prisma } from '../lib/prisma';
import { wrap } from '../lib/asyncHandler';
import { parseSort, str } from '../lib/listQuery';
import { ratingSummaries, summaryOf } from '../lib/ratings';

const SORTS = ['name', 'address', 'rating', 'myRating'] as const;

/** Normal-user store listing: search by name/address, overall rating, and my own rating. */
export const listStores = wrap(async (req, res) => {
  const { sort, order } = parseSort(req, SORTS, 'name');
  const name = str(req.query.name);
  const address = str(req.query.address);
  const q = str(req.query.q); // convenience: matches name OR address

  const where: Prisma.StoreWhereInput = {
    ...(name && { name: { contains: name, mode: 'insensitive' } }),
    ...(address && { address: { contains: address, mode: 'insensitive' } }),
    ...(q && {
      OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { address: { contains: q, mode: 'insensitive' } },
      ],
    }),
  };

  const stores = await prisma.store.findMany({
    where,
    ...(sort === 'name' || sort === 'address' ? { orderBy: { [sort]: order } } : {}),
    select: { id: true, name: true, address: true },
  });
  const ids = stores.map((s) => s.id);
  const [summaries, mine] = await Promise.all([
    ratingSummaries(ids),
    prisma.rating.findMany({ where: { userId: req.auth!.id, storeId: { in: ids } } }),
  ]);
  const mineByStore = new Map(mine.map((r) => [r.storeId, r.value]));

  const rows = stores.map((s) => ({
    ...s,
    rating: summaryOf(summaries, s.id).average,
    ratingCount: summaryOf(summaries, s.id).count,
    myRating: mineByStore.get(s.id) ?? null,
  }));
  if (sort === 'rating' || sort === 'myRating') {
    const dir = order === 'asc' ? 1 : -1;
    rows.sort((a, b) => ((a[sort] ?? 0) - (b[sort] ?? 0)) * dir);
  }
  res.json({ stores: rows });
});

/** Submit or modify the current user's rating for a store (upsert). */
export const rateStore = wrap(async (req, res) => {
  const storeId = Number(req.params.id);
  if (!Number.isInteger(storeId)) throw new HttpError(400, 'Invalid store id');
  const store = await prisma.store.findUnique({ where: { id: storeId } });
  if (!store) throw new HttpError(404, 'Store not found');

  const userId = req.auth!.id;
  const { value } = req.body;
  const rating = await prisma.rating.upsert({
    where: { userId_storeId: { userId, storeId } },
    create: { userId, storeId, value },
    update: { value },
  });
  const summary = summaryOf(await ratingSummaries([storeId]), storeId);
  res.json({ myRating: rating.value, rating: summary.average, ratingCount: summary.count });
});
