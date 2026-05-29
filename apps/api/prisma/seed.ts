import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const email = 'demo@example.com';
  const password = 'demo1234';
  const hash = await bcrypt.hash(password, 10);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return;

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash: hash,
      name: 'Demo User'
    }
  });

  await prisma.task.createMany({
    data: [
      { title: 'Bienvenido/a', description: 'Primera tarea del demo', userId: user.id },
      { title: 'Configurar Blue-Green', description: 'Completar evidencias', userId: user.id }
    ]
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

