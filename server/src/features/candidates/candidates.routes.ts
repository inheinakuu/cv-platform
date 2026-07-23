import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth } from '../../middleware/requireAuth';
import { requireRole } from '../../middleware/requireRole';
import { asyncHandler } from '../../shared/asyncHandler';
import * as candidatesController from './candidates.controller';

export const candidatesRouter = Router();

// The read-only public profile "personal page" — Recruiters/Admins only
// (req: "only the profile owner and Administrators may edit or view the full
// profile"; this is deliberately a limited view, not the full profile).
candidatesRouter.use(requireAuth, requireRole(Role.RECRUITER, Role.ADMIN));
candidatesRouter.get('/:id/public-profile', asyncHandler(candidatesController.getPublicProfile));
candidatesRouter.get('/:id/cvs', asyncHandler(candidatesController.listPublicCvs));
