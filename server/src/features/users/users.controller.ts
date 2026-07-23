import { Request, Response } from 'express';
import { z } from 'zod';
import { Role } from '@prisma/client';
import { getPageParams } from '../../shared/pagination';
import * as usersService from './users.service';
import * as profileService from '../profile/profile.service';
import { updateSchema as updateProfileSchema } from '../profile/profile.controller';
import * as pavService from '../profileAttributeValues/pav.service';
import { upsertSchema as upsertValueSchema } from '../profileAttributeValues/pav.controller';

export async function list(req: Request, res: Response) {
  res.json(await usersService.listUsers(getPageParams(req)));
}

const roleSchema = z.object({ role: z.nativeEnum(Role) });

export async function setRole(req: Request, res: Response) {
  const { role } = roleSchema.parse(req.body);
  res.json(await usersService.setRole(req.params.id, role));
}

const blockedSchema = z.object({ blocked: z.boolean() });

export async function setBlocked(req: Request, res: Response) {
  const { blocked } = blockedSchema.parse(req.body);
  res.json(await usersService.setBlocked(req.params.id, blocked));
}

export async function remove(req: Request, res: Response) {
  await usersService.deleteUser(req.params.id);
  res.status(204).end();
}

// Admin equivalents of the "own profile" endpoints (req #8: edit others'
// profiles) — same service functions and validation as /api/profile/me and
// /api/profile/attribute-values, just parameterized by the target user's id.
export async function getProfile(req: Request, res: Response) {
  res.json(await profileService.getProfile(req.params.id));
}

export async function updateProfile(req: Request, res: Response) {
  const input = updateProfileSchema.parse(req.body);
  await profileService.updateProfile({ userId: req.params.id, expectedVersion: input.version, ...input });
  res.status(204).end();
}

export async function listAttributeValues(req: Request, res: Response) {
  res.json(await pavService.listOwnValues(req.params.id));
}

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
