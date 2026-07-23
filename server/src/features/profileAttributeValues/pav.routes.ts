import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth } from '../../middleware/requireAuth';
import { requireRole } from '../../middleware/requireRole';
import { asyncHandler } from '../../shared/asyncHandler';
import * as pavController from './pav.controller';

export const pavRouter = Router();

pavRouter.use(requireAuth, requireRole(Role.CANDIDATE));
pavRouter.get('/', asyncHandler(pavController.list));
pavRouter.put('/:attributeId', asyncHandler(pavController.upsert));
