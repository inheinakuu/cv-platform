import { Router } from 'express';
import { attachUserIfPresent } from '../../middleware/requireAuth';
import { asyncHandler } from '../../shared/asyncHandler';
import * as searchController from './search.controller';

export const searchRouter = Router();

// Public — guests can search positions (req #4/#26); attachUserIfPresent only
// widens the result set with candidate matches when the caller is staff.
searchRouter.get('/', attachUserIfPresent, asyncHandler(searchController.search));
