import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth';
import * as uploadsController from './uploads.controller';

export const uploadsRouter = Router();

uploadsRouter.post('/signature', requireAuth, uploadsController.getSignature);
