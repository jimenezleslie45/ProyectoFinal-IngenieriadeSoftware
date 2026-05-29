import { Router } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { requireAuth, AuthedRequest } from '../lib/authMiddleware.js';

const prisma = new PrismaClient();
export const router = Router();

router.use(requireAuth);

router.get('/', async (req: AuthedRequest, res) => {
  const userId = req.user!.id;
  const tasks = await prisma.task.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  });
  return res.status(200).json({ tasks });
});

const createSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1).optional()
});

router.post('/', async (req: AuthedRequest, res) => {
  const body = createSchema.safeParse(req.body);
  if (!body.success) return res.status(400).json({ message: 'Invalid payload', issues: body.error.issues });

  const task = await prisma.task.create({
    data: { title: body.data.title, description: body.data.description, userId: req.user!.id }
  });

  return res.status(201).json({ task });
});

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().min(1).nullable().optional(),
  done: z.boolean().optional()
});

router.put('/:id', async (req: AuthedRequest, res) => {
  const body = updateSchema.safeParse(req.body);
  if (!body.success) return res.status(400).json({ message: 'Invalid payload', issues: body.error.issues });

  const { id } = req.params;
  const userId = req.user!.id;

  const existing = await prisma.task.findFirst({ where: { id, userId } });
  if (!existing) return res.status(404).json({ message: 'Not found' });

  const task = await prisma.task.update({
    where: { id },
    data: {
      title: body.data.title,
      description: body.data.description === undefined ? undefined : body.data.description,
      done: body.data.done
    }
  });

  return res.status(200).json({ task });
});

router.delete('/:id', async (req: AuthedRequest, res) => {
  const { id } = req.params;
  const userId = req.user!.id;

  const existing = await prisma.task.findFirst({ where: { id, userId } });
  if (!existing) return res.status(404).json({ message: 'Not found' });

  await prisma.task.delete({ where: { id } });
  return res.status(204).send();
});

