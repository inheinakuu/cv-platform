import { Request, Response } from 'express';
import { z } from 'zod';
import { AccessOperator } from '@prisma/client';
import { getPageParams } from '../../shared/pagination';
import * as positionsService from './positions.service';

export async function list(req: Request, res: Response) {
  const tagId = typeof req.query.tag === 'string' ? req.query.tag : undefined;
  res.json(await positionsService.listPositions(getPageParams(req), { tagId }));
}

export async function get(req: Request, res: Response) {
  res.json(await positionsService.getPosition(req.params.id));
}

export async function latest(_req: Request, res: Response) {
  res.json(await positionsService.getLatestPositions());
}

export async function popular(_req: Request, res: Response) {
  res.json(await positionsService.getPopularPositions());
}

const createSchema = z.object({
  title: z.string().min(1),
  description: z.string(),
});

export async function create(req: Request, res: Response) {
  const input = createSchema.parse(req.body);
  const position = await positionsService.createPosition({ ...input, createdById: req.user!.id });
  res.status(201).json(position);
}

const ruleSchema = z.object({
  attributeId: z.string().uuid(),
  operator: z.nativeEnum(AccessOperator).optional(),
  compareValue: z.string().optional(),
});
const attributesSchema = z.object({ attributes: z.array(ruleSchema) });

export async function setAttributes(req: Request, res: Response) {
  const { attributes } = attributesSchema.parse(req.body);
  await positionsService.setPositionAttributes(req.params.id, attributes);
  res.status(204).end();
}

const updateSchema = z.object({
  version: z.number().int().nonnegative(),
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  maxProjects: z.number().int().positive().optional(),
  requiredTagIds: z.array(z.string().uuid()).optional(),
});

export async function update(req: Request, res: Response) {
  const input = updateSchema.parse(req.body);
  await positionsService.updatePosition({ id: req.params.id, expectedVersion: input.version, ...input });
  res.status(204).end();
}

export async function remove(req: Request, res: Response) {
  await positionsService.deletePosition(req.params.id);
  res.status(204).end();
}

export async function copy(req: Request, res: Response) {
  const position = await positionsService.copyPosition(req.params.id, req.user!.id);
  res.status(201).json(position);
}
