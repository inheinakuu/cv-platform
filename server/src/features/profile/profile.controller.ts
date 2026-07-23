import { Request, Response } from 'express';
import { z } from 'zod';
import * as profileService from './profile.service';

export async function getMe(req: Request, res: Response) {
  res.json(await profileService.getProfile(req.user!.id));
}

// Exported so users.controller.ts (Admin editing another user's profile) can
// reuse the exact same validation instead of redeclaring it.
export const updateSchema = z.object({
  version: z.number().int().nonnegative(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  location: z.string().optional(),
  photoUrl: z.string().url().optional(),
});

export async function updateMe(req: Request, res: Response) {
  const input = updateSchema.parse(req.body);
  await profileService.updateProfile({ userId: req.user!.id, expectedVersion: input.version, ...input });
  res.status(204).end();
}
