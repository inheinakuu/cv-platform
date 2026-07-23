import { Request, Response } from 'express';
import { z } from 'zod';
import { Role } from '@prisma/client';
import { getPageParams } from '../../shared/pagination';
import * as usersService from './users.service';
import * as profileService from '../profile/profile.service';
import * as pavService from '../profileAttributeValues/pav.service';

export async function list(req: Request, res: Response) {
  res.json(await usersService.listUsers(getPageParams(req)));
}

const roleSchema = z.object({ role: z.nativeEnum(Role) });

export async function setRole(req: Request, res: Response) {
  const { role } = roleSchema.parse(req.body);
  res.json(await usersService.setRole(req.params.id, role, req.user!.id));
}

const blockedSchema = z.object({ blocked: z.boolean() });

export async function setBlocked(req: Request, res: Response) {
  const { blocked } = blockedSchema.parse(req.body);
  res.json(await usersService.setBlocked(req.params.id, blocked, req.user!.id));
}

export async function remove(req: Request, res: Response) {
  await usersService.deleteUser(req.params.id, req.user!.id);
  res.status(204).end();
}

// Admin equivalents of the "own profile" endpoints (req #8: edit others'
// profiles) — same service functions as /api/profile/me, just parameterized
// by the target user's id instead of the caller's.
export async function getProfile(req: Request, res: Response) {
  res.json(await profileService.getProfile(req.params.id));
}

const updateProfileSchema = z.object({
  version: z.number().int().nonnegative(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  location: z.string().optional(),
  photoUrl: z.string().url().optional(),
});

export async function updateProfile(req: Request, res: Response) {
  const input = updateProfileSchema.parse(req.body);
  await profileService.updateProfile({ userId: req.params.id, expectedVersion: input.version, ...input });
  res.status(204).end();
}

export async function listAttributeValues(req: Request, res: Response) {
  res.json(await pavService.listOwnValues(req.params.id));
}

const upsertValueSchema = z.object({
  version: z.number().int().nonnegative(),
  valueString: z.string().optional(),
  valueNumber: z.number().optional(),
  valueBoolean: z.boolean().optional(),
  valueDate: z.coerce.date().optional(),
  valueDateStart: z.coerce.date().optional(),
  valueDateEnd: z.coerce.date().optional(),
  valueDropdownOptionId: z.string().optional(),
});

export async function upsertAttributeValue(req: Request, res: Response) {
  const { version, ...data } = upsertValueSchema.parse(req.body);
  await pavService.upsertValue({
    candidateId: req.params.id,
    attributeId: req.params.attributeId,
    expectedVersion: version,
    data,
  });
  res.status(204).end();
}
