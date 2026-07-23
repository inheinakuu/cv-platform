import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth } from '../../middleware/requireAuth';
import { requireRole } from '../../middleware/requireRole';
import { asyncHandler } from '../../shared/asyncHandler';
import * as cvController from './cv.controller';

export const cvRouter = Router();

cvRouter.use(requireAuth, requireRole(Role.CANDIDATE));
cvRouter.get('/', asyncHandler(cvController.list));
cvRouter.post('/', asyncHandler(cvController.create));
cvRouter.get('/:id/view', asyncHandler(cvController.view));
cvRouter.delete('/:id', asyncHandler(cvController.remove));
