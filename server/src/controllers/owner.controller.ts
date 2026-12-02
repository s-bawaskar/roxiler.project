import { HttpError } from '../lib/httpError';
import { prisma } from '../lib/prisma';
import { wrap } from '../lib/asyncHandler';
import { parseSort } from '../lib/listQuery';
import { ratingSummaries, summaryOf } from '../lib/ratings';

const SORTS = ['name', 'email', 'value', 'updatedAt'] as const;

export const dashboard = wrap(async (req, res) => {
  const store = await prisma.store.findUnique({ where: { ownerId: req.auth!.id } });
  if (!store) throw new HttpError(404, 'No store is assigned to your account yet');

  const { sort, order } = parseSort(req, SORTS, 'updatedAt');
  const orderBy =
    sort === 'name' || sort === 'email'
      ? { user: { [sort]: order } }
      : { [sort]: order };

  const [summary, ratings] = await Promise.all([
    ratingSummaries([store.id]).then((m) => summaryOf(m, store.id)),
    prisma.rating.findMany({
      where: { storeId: store.id },
      orderBy,
      select: {
        value: true,
        updatedAt: true,
        user: { select: { id: true, name: true, email: true, address: true } },
      },
    }),
  ]);

  res.json({
    store: { id: store.id, name: store.name, address: store.address },
    averageRating: summary.average,
    ratingCount: summary.count,
    raters: ratings.map((r) => ({ ...r.user, value: r.value, updatedAt: r.updatedAt })),
  });
});
