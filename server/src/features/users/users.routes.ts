import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth } from '../../middleware/requireAuth';
import { requireRole } from '../../middleware/requireRole';
import { asyncHandler } from '../../shared/asyncHandler';
import * as usersController from './users.controller';

export const usersRouter = Router();

usersRouter.use(requireAuth, requireRole(Role.ADMIN));

usersRouter.get('/', asyncHandler(usersController.list));
usersRouter.put('/:id/role', asyncHandler(usersController.setRole));
usersRouter.put('/:id/blocked', asyncHandler(usersController.setBlocked));
usersRouter.delete('/:id', asyncHandler(usersController.remove));

usersRouter.get('/:id/profile', asyncHandler(usersController.getProfile));
usersRouter.put('/:id/profile', asyncHandler(usersController.updateProfile));
usersRouter.get('/:id/attribute-values', asyncHandler(usersController.listAttributeValues));
usersRouter.put('/:id/attribute-values/:attributeId', asyncHandler(usersController.upsertAttributeValue));
