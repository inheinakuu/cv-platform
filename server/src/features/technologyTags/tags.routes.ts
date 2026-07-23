import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth';
import { asyncHandler } from '../../shared/asyncHandler';
import * as tagsController from './tags.controller';

export const tagsRouter = Router();

tagsRouter.get('/', requireAuth, asyncHandler(tagsController.list));
