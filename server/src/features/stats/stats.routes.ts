import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler';
import * as statsController from './stats.controller';

export const statsRouter = Router();

// Public — the home page's Statistics/Tag Cloud sections are visible to guests (req #4/#22).
statsRouter.get('/summary', asyncHandler(statsController.summary));
statsRouter.get('/tag-cloud', asyncHandler(statsController.tagCloud));
