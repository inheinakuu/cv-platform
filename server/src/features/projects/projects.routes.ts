import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth } from '../../middleware/requireAuth';
import { requireRole } from '../../middleware/requireRole';
import { asyncHandler } from '../../shared/asyncHandler';
import * as projectsController from './projects.controller';

export const projectsRouter = Router();

projectsRouter.use(requireAuth, requireRole(Role.CANDIDATE));
projectsRouter.get('/', asyncHandler(projectsController.list));
projectsRouter.post('/', asyncHandler(projectsController.create));
projectsRouter.put('/:id', asyncHandler(projectsController.update));
projectsRouter.delete('/:id', asyncHandler(projectsController.remove));
