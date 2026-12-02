import bcrypt from 'bcryptjs';
import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

// All seeded accounts use this password (meets the validation rules).
const PASSWORD = 'Password@123';

async function main() {
  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  const mk = (name: string, email: string, role: Role, address: string) =>
    prisma.user.upsert({
      where: { email },
      update: {},
      create: { name, email, role, address, passwordHash },
    });

  await mk('System Administrator Account', 'admin@example.com', 'ADMIN', '1 Admin Plaza, Pune');
  const owner1 = await mk('Olivia Owner Of Coffee House', 'owner1@example.com', 'OWNER', '12 Brew Street, Mumbai');
  const owner2 = await mk('Oscar Owner Of Book Corner', 'owner2@example.com', 'OWNER', '34 Page Lane, Delhi');

  const users = await Promise.all(
    [1, 2, 3].map((i) =>
      mk(`Normal Test User Number ${i}`, `user${i}@example.com`, 'USER', `${i} Residential Road, Bengaluru`),
    ),
  );

  const coffee = await prisma.store.upsert({
    where: { email: 'coffee@example.com' },
    update: {},
    create: { name: 'Coffee House Central', email: 'coffee@example.com', address: '12 Brew Street, Mumbai', ownerId: owner1.id },
  });
  const books = await prisma.store.upsert({
    where: { email: 'books@example.com' },
    update: {},
    create: { name: 'Book Corner Emporium', email: 'books@example.com', address: '34 Page Lane, Delhi', ownerId: owner2.id },
  });
  await prisma.store.upsert({
    where: { email: 'gadgets@example.com' },
    update: {},
    create: { name: 'Gadget Galaxy Superstore', email: 'gadgets@example.com', address: '56 Circuit Avenue, Chennai' },
  });

  const ratings: [number, number, number][] = [
    [users[0].id, coffee.id, 5],
    [users[1].id, coffee.id, 4],
    [users[2].id, coffee.id, 3],
    [users[0].id, books.id, 4],
    [users[1].id, books.id, 2],
  ];
  for (const [userId, storeId, value] of ratings) {
    await prisma.rating.upsert({
      where: { userId_storeId: { userId, storeId } },
      update: { value },
      create: { userId, storeId, value },
    });
  }

  console.log(`Seed complete. Login with admin@example.com / ${PASSWORD}`);
}

main().finally(() => prisma.$disconnect());
