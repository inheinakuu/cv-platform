import { Request, Response } from 'express';
import { z } from 'zod';
import * as pavService from './pav.service';

export async function list(req: Request, res: Response) {
  res.json(await pavService.listOwnValues(req.user!.id));
}

// Exported so users.controller.ts (Admin editing another user's values) can
// reuse the exact same validation instead of redeclaring it.
export const upsertSchema = z.object({
  version: z.number().int().nonnegative(),
  valueString: z.string().optional(),
  valueNumber: z.number().optional(),
  valueBoolean: z.boolean().optional(),
  valueDate: z.coerce.date().optional(),
  valueDateStart: z.coerce.date().optional(),
  valueDateEnd: z.coerce.date().optional(),
  valueDropdownOptionId: z.string().optional(),
});

export async function upsert(req: Request, res: Response) {
  const { version, ...data } = upsertSchema.parse(req.body);
  await pavService.upsertValue({
    candidateId: req.user!.id,
    attributeId: req.params.attributeId,
    expectedVersion: version,
    data,
  });
  res.status(204).end();
}
