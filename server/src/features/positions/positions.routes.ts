import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth } from '../../middleware/requireAuth';
import { requireRole } from '../../middleware/requireRole';
import { asyncHandler } from '../../shared/asyncHandler';
import * as positionsController from './positions.controller';

export const positionsRouter = Router();

// Visible to guests (req #4: unauthenticated users can view positions).
// /latest and /popular must be registered before /:id or Express would treat
// "latest"/"popular" as an :id value.
positionsRouter.get('/', asyncHandler(positionsController.list));
positionsRouter.get('/latest', asyncHandler(positionsController.latest));
positionsRouter.get('/popular', asyncHandler(positionsController.popular));
positionsRouter.get('/:id', asyncHandler(positionsController.get));

const manage = [requireAuth, requireRole(Role.RECRUITER, Role.ADMIN)];
positionsRouter.post('/', ...manage, asyncHandler(positionsController.create));
positionsRouter.post('/:id/copy', ...manage, asyncHandler(positionsController.copy));
positionsRouter.put('/:id', ...manage, asyncHandler(positionsController.update));
positionsRouter.put('/:id/attributes', ...manage, asyncHandler(positionsController.setAttributes));
positionsRouter.delete('/:id', ...manage, asyncHandler(positionsController.remove));
