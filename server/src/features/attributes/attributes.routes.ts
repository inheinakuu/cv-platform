import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth } from '../../middleware/requireAuth';
import { requireRole } from '../../middleware/requireRole';
import { asyncHandler } from '../../shared/asyncHandler';
import * as attributesController from './attributes.controller';

export const attributesRouter = Router();

attributesRouter.get('/', requireAuth, asyncHandler(attributesController.list));

const manageAttributes = [requireAuth, requireRole(Role.RECRUITER, Role.ADMIN)];
attributesRouter.post('/', ...manageAttributes, asyncHandler(attributesController.create));
attributesRouter.put('/:id', ...manageAttributes, asyncHandler(attributesController.update));
attributesRouter.delete('/:id', ...manageAttributes, asyncHandler(attributesController.remove));
