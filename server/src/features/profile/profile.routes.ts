import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth';
import { asyncHandler } from '../../shared/asyncHandler';
import * as profileController from './profile.controller';

export const profileRouter = Router();

profileRouter.get('/me', requireAuth, asyncHandler(profileController.getMe));
profileRouter.put('/me', requireAuth, asyncHandler(profileController.updateMe));
