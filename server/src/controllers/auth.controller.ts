import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { env } from '../config/env';
import { HttpError } from '../lib/httpError';
import { prisma } from '../lib/prisma';
import { wrap } from '../lib/asyncHandler';

const BCRYPT_ROUNDS = 10;

const publicUser = (u: { id: number; name: string; email: string; address: string; role: Role }) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  address: u.address,
  role: u.role,
});

const sign = (id: number, role: Role) =>
  jwt.sign({ id, role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn } as jwt.SignOptions);

export const signup = wrap(async (req, res) => {
  const { name, email, address, password } = req.body;
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new HttpError(409, 'Email is already registered');
  // Role is always USER for public signup; any client-sent role is stripped by the zod schema.
  const user = await prisma.user.create({
    data: { name, email, address, passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS), role: 'USER' },
  });
  res.status(201).json({ token: sign(user.id, user.role), user: publicUser(user) });
});

export const login = wrap(async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  // Same message for unknown email and wrong password to avoid user enumeration.
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Invalid email or password');
  }
  res.json({ token: sign(user.id, user.role), user: publicUser(user) });
});

export const me = wrap(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.auth!.id } });
  if (!user) throw new HttpError(401, 'User no longer exists');
  res.json({ user: publicUser(user) });
});

export const changePassword = wrap(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await prisma.user.findUnique({ where: { id: req.auth!.id } });
  if (!user) throw new HttpError(401, 'User no longer exists');
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new HttpError(400, 'Current password is incorrect');
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(newPassword, BCRYPT_ROUNDS) },
  });
  res.json({ message: 'Password updated' });
});

export { BCRYPT_ROUNDS };
