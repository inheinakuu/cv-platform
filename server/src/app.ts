import path from 'path';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { env } from './config/env';
import { passport } from './config/passport';
import { authRouter } from './features/auth/auth.routes';
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';

export const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

if (env.NODE_ENV !== 'production') {
  // In production the client is served from the same origin (see below), so CORS isn't needed.
  app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
}

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRouter);
// Any /api/* path not matched by a router above is a genuine 404, not a client route.
app.use('/api', notFound);

if (env.NODE_ENV === 'production') {
  const clientDist = path.join(__dirname, '../../client/dist');
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use(errorHandler);
