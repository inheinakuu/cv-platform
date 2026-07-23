import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth } from '../../middleware/requireAuth';
import { requireRole } from '../../middleware/requireRole';
import { asyncHandler } from '../../shared/asyncHandler';
import * as likesController from './likes.controller';

export const likesRouter = Router();

likesRouter.use(requireAuth, requireRole(Role.RECRUITER, Role.ADMIN));
likesRouter.post('/:cvId', asyncHandler(likesController.like));
likesRouter.delete('/:cvId', asyncHandler(likesController.unlike));
