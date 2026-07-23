import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth } from '../../middleware/requireAuth';
import { requireRole } from '../../middleware/requireRole';
import { asyncHandler } from '../../shared/asyncHandler';
import * as cvController from './cv.controller';

export const cvRouter = Router();

cvRouter.use(requireAuth);

const candidateOnly = requireRole(Role.CANDIDATE);
cvRouter.get('/', candidateOnly, asyncHandler(cvController.list));
cvRouter.post('/', candidateOnly, asyncHandler(cvController.create));
cvRouter.delete('/:id', candidateOnly, asyncHandler(cvController.remove));

// Candidates see only their own CV; Recruiters/Admins may open any CV, strictly
// read-only (req #19) — getCvForViewer enforces the split, not route middleware.
cvRouter.get('/:id/view', asyncHandler(cvController.view));

cvRouter.get(
  '/by-position/:positionId',
  requireRole(Role.RECRUITER, Role.ADMIN),
  asyncHandler(cvController.listForPosition),
);
