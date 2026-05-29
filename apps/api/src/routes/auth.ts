import { Router } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { signJwt } from '../lib/jwt.js';

const prisma = new PrismaClient();
export const router = Router();

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1).optional()
});

router.post('/signup', async (req, res) => {
  const body = signupSchema.safeParse(req.body);
  if (!body.success) return res.status(400).json({ message: 'Invalid payload', issues: body.error.issues });

  const { email, password, name } = body.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ message: 'Email already in use' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { email, passwordHash, name }
  });

  const token = signJwt({ sub: user.id, email: user.email });
  return res.status(201).json({ token, user: { id: user.id, email: user.email, name: user.name } });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

router.post('/login', async (req, res) => {
  const body = loginSchema.safeParse(req.body);
  if (!body.success) return res.status(400).json({ message: 'Invalid payload', issues: body.error.issues });

  const { email, password } = body.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  const token = signJwt({ sub: user.id, email: user.email });
  return res.status(200).json({ token, user: { id: user.id, email: user.email, name: user.name } });
});

router.get('/me', async (req, res) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ message: 'Unauthorized' });

  const token = auth.slice('Bearer '.length);
  try {
    const { verifyJwt } = await import('../lib/jwt.js');
    const payload = verifyJwt(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true }
    });
    if (!user) return res.status(404).json({ message: 'Not found' });
    return res.status(200).json({ user });
  } catch {
    return res.status(401).json({ message: 'Unauthorized' });
  }
});


