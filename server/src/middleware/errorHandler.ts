import { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../shared/ApiError';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ApiError) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({ error: 'Invalid request', issues: err.issues });
    return;
  }

  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
};
