import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth } from '../../middleware/requireAuth';
import { requireRole } from '../../middleware/requireRole';
import { asyncHandler } from '../../shared/asyncHandler';
import * as categoriesController from './categories.controller';

export const categoriesRouter = Router();

categoriesRouter.get('/', requireAuth, asyncHandler(categoriesController.list));
categoriesRouter.post(
  '/',
  requireAuth,
  requireRole(Role.RECRUITER, Role.ADMIN),
  asyncHandler(categoriesController.create),
);
