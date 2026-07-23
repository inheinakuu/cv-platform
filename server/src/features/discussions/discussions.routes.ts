import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth';
import { asyncHandler } from '../../shared/asyncHandler';
import * as discussionsController from './discussions.controller';

export const discussionsRouter = Router();

// Reading a position's discussion is public, same as the position itself (req #4).
discussionsRouter.get('/:positionId', asyncHandler(discussionsController.list));
// Posting requires an account — both Candidates and Recruiters participate (req #6/#7).
discussionsRouter.post('/:positionId', requireAuth, asyncHandler(discussionsController.post));
