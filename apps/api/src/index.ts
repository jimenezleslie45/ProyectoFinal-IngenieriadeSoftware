import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';

import { router as authRouter } from './routes/auth.js';
import { router as taskRouter } from './routes/tasks.js';


const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/healthz', (_req, res) => {
  res.status(200).json({ ok: true });
});

app.use('/api/auth', authRouter);
app.use('/api/tasks', taskRouter);

const port = process.env.PORT ? Number(process.env.PORT) : 4000;
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`[api] listening on :${port}`);
});

