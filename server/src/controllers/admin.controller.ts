import bcrypt from 'bcryptjs';
import { Prisma, Role } from '@prisma/client';
import { HttpError } from '../lib/httpError';
import { prisma } from '../lib/prisma';
import { wrap } from '../lib/asyncHandler';
import { parseSort, str } from '../lib/listQuery';
import { ratingSummaries, summaryOf } from '../lib/ratings';
import { BCRYPT_ROUNDS } from './auth.controller';

export const stats = wrap(async (_req, res) => {
  const [users, stores, ratings] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    prisma.rating.count(),
  ]);
  res.json({ users, stores, ratings });
});

export const createUser = wrap(async (req, res) => {
  const { name, email, address, password, role } = req.body;
  const user = await prisma.user.create({
    data: { name, email, address, role, passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS) },
    select: { id: true, name: true, email: true, address: true, role: true },
  });
  res.status(201).json({ user });
});

const USER_SORTS = ['name', 'email', 'address', 'role'] as const;

export const listUsers = wrap(async (req, res) => {
  const { sort, order } = parseSort(req, USER_SORTS, 'name');
  const name = str(req.query.name);
  const email = str(req.query.email);
  const address = str(req.query.address);
  const role = str(req.query.role);

  const where: Prisma.UserWhereInput = {
    ...(name && { name: { contains: name, mode: 'insensitive' } }),
    ...(email && { email: { contains: email, mode: 'insensitive' } }),
    ...(address && { address: { contains: address, mode: 'insensitive' } }),
    ...(role && (['ADMIN', 'USER', 'OWNER'] as string[]).includes(role) && { role: role as Role }),
  };
  const users = await prisma.user.findMany({
    where,
    orderBy: { [sort]: order },
    select: { id: true, name: true, email: true, address: true, role: true },
  });
  res.json({ users });
});

export const getUser = wrap(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new HttpError(400, 'Invalid user id');
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      role: true,
      ownedStore: { select: { id: true, name: true } },
    },
  });
  if (!user) throw new HttpError(404, 'User not found');

  let rating: number | null | undefined;
  if (user.role === 'OWNER') {
    rating = user.ownedStore ? summaryOf(await ratingSummaries([user.ownedStore.id]), user.ownedStore.id).average : null;
  }
  res.json({ user: { ...user, ...(user.role === 'OWNER' && { rating }) } });
});

export const createStore = wrap(async (req, res) => {
  const { name, email, address, ownerId } = req.body;
  if (ownerId) {
    const owner = await prisma.user.findUnique({ where: { id: ownerId } });
    if (!owner) throw new HttpError(400, 'Owner not found');
    if (owner.role !== 'OWNER') throw new HttpError(400, 'Selected user is not a Store Owner');
    if (await prisma.store.findUnique({ where: { ownerId } })) {
      throw new HttpError(409, 'That owner already has a store');
    }
  }
  const store = await prisma.store.create({ data: { name, email, address, ownerId: ownerId ?? null } });
  res.status(201).json({ store });
});

const STORE_SORTS = ['name', 'email', 'address', 'rating'] as const;

export const listStores = wrap(async (req, res) => {
  const { sort, order } = parseSort(req, STORE_SORTS, 'name');
  const name = str(req.query.name);
  const email = str(req.query.email);
  const address = str(req.query.address);

  const stores = await prisma.store.findMany({
    where: {
      ...(name && { name: { contains: name, mode: 'insensitive' } }),
      ...(email && { email: { contains: email, mode: 'insensitive' } }),
      ...(address && { address: { contains: address, mode: 'insensitive' } }),
    },
    ...(sort !== 'rating' && { orderBy: { [sort]: order } }),
    select: { id: true, name: true, email: true, address: true, ownerId: true },
  });
  const summaries = await ratingSummaries(stores.map((s) => s.id));
  const rows = stores.map((s) => ({ ...s, rating: summaryOf(summaries, s.id).average }));
  if (sort === 'rating') {
    const dir = order === 'asc' ? 1 : -1;
    rows.sort((a, b) => ((a.rating ?? 0) - (b.rating ?? 0)) * dir);
  }
  res.json({ stores: rows });
});

/** Users with role OWNER who don't own a store yet (for the add-store dropdown). */
export const availableOwners = wrap(async (_req, res) => {
  const owners = await prisma.user.findMany({
    where: { role: 'OWNER', ownedStore: null },
    select: { id: true, name: true, email: true },
    orderBy: { name: 'asc' },
  });
  res.json({ owners });
});
