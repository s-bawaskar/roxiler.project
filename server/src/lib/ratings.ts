import { prisma } from './prisma';

export interface RatingSummary {
  average: number | null;
  count: number;
}

/** Average rating (rounded to 1 decimal) and count per store id. */
export async function ratingSummaries(storeIds: number[]): Promise<Map<number, RatingSummary>> {
  const map = new Map<number, RatingSummary>();
  if (storeIds.length === 0) return map;
  const rows = await prisma.rating.groupBy({
    by: ['storeId'],
    where: { storeId: { in: storeIds } },
    _avg: { value: true },
    _count: { value: true },
  });
  for (const r of rows) {
    map.set(r.storeId, {
      average: r._avg.value === null ? null : Math.round(r._avg.value * 10) / 10,
      count: r._count.value,
    });
  }
  return map;
}

export const summaryOf = (map: Map<number, RatingSummary>, id: number): RatingSummary =>
  map.get(id) ?? { average: null, count: 0 };
