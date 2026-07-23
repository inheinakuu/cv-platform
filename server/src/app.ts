import path from 'path';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { env } from './config/env';
import { passport } from './config/passport';
import { authRouter } from './features/auth/auth.routes';
import { categoriesRouter } from './features/categories/categories.routes';
import { attributesRouter } from './features/attributes/attributes.routes';
import { profileRouter } from './features/profile/profile.routes';
import { pavRouter } from './features/profileAttributeValues/pav.routes';
import { tagsRouter } from './features/technologyTags/tags.routes';
import { projectsRouter } from './features/projects/projects.routes';
import { positionsRouter } from './features/positions/positions.routes';
import { cvRouter } from './features/cv/cv.routes';
import { uploadsRouter } from './features/uploads/uploads.routes';
import { likesRouter } from './features/likes/likes.routes';
import { discussionsRouter } from './features/discussions/discussions.routes';
import { searchRouter } from './features/search/search.routes';
import { usersRouter } from './features/users/users.routes';
import { statsRouter } from './features/stats/stats.routes';
import { candidatesRouter } from './features/candidates/candidates.routes';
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
app.use('/api/categories', categoriesRouter);
app.use('/api/attributes', attributesRouter);
app.use('/api/profile/attribute-values', pavRouter);
app.use('/api/profile', profileRouter);
app.use('/api/tags', tagsRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/positions', positionsRouter);
app.use('/api/cv', cvRouter);
app.use('/api/uploads', uploadsRouter);
app.use('/api/likes', likesRouter);
app.use('/api/discussions', discussionsRouter);
app.use('/api/search', searchRouter);
app.use('/api/users', usersRouter);
app.use('/api/stats', statsRouter);
app.use('/api/candidates', candidatesRouter);
// Any /api/* path not matched by a router above is a genuine 404, not a client route.
app.use('/api', notFound);

if (env.NODE_ENV === 'production') {
  const clientDist = path.join(__dirname, '../../client/dist');
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use(errorHandler);
