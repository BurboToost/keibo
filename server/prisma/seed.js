import 'dotenv/config';
import prisma from '../src/db.js';
import { hashPassword } from '../src/utils/auth.js';
import { posts as mockPosts } from '../../client/src/data/mockPosts.js';

async function main() {
  await prisma.user.upsert({
    where: { email: 'admin@keibo.app' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@keibo.app',
      passwordHash: hashPassword('admin1234'),
      role: 'admin',
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@keibo.app' },
    update: {},
    create: {
      username: 'reader',
      email: 'user@keibo.app',
      passwordHash: hashPassword('user1234'),
      role: 'user',
    },
  });

  for (const item of mockPosts) {
    await prisma.post.upsert({
      where: { slug: item.slug },
      update: {},
      create: {
        slug: item.slug,
        title: item.title,
        excerpt: item.excerpt,
        category: item.category,
        author: item.author,
        body: item.body,
        views: item.views,
        likes: Math.floor(item.views / 10),
        createdAt: new Date(`${item.date}T10:00:00.000Z`),
      },
    });
  }

  console.log(`Seeded 2 accounts (admin & user) and ${mockPosts.length} posts into PostgreSQL.`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
