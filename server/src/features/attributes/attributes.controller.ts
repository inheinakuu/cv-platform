import { Request, Response } from 'express';
import { z } from 'zod';
import { AttributeType } from '@prisma/client';
import * as attributesService from './attributes.service';

export async function list(req: Request, res: Response) {
  const attributes = await attributesService.listAttributes({
    prefix: typeof req.query.prefix === 'string' ? req.query.prefix : undefined,
    categoryId: typeof req.query.category === 'string' ? req.query.category : undefined,
    recentlyUsedByUserId: req.query.recentlyUsed === 'true' ? req.user!.id : undefined,
  });
  res.json(attributes);
}

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  type: z.nativeEnum(AttributeType),
  categoryId: z.string().uuid(),
  dropdownOptions: z.array(z.string().min(1)).optional(),
});

export async function create(req: Request, res: Response) {
  const input = createSchema.parse(req.body);
  const attribute = await attributesService.createAttribute({ ...input, createdById: req.user!.id });
  res.status(201).json(attribute);
}

const updateSchema = z.object({
  version: z.number().int().nonnegative(),
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  categoryId: z.string().uuid().optional(),
});

export async function update(req: Request, res: Response) {
  const input = updateSchema.parse(req.body);
  await attributesService.updateAttribute({
    id: req.params.id,
    expectedVersion: input.version,
    name: input.name,
    description: input.description,
    categoryId: input.categoryId,
  });
  res.status(204).end();
}

export async function remove(req: Request, res: Response) {
  await attributesService.deleteAttribute(req.params.id);
  res.status(204).end();
}
