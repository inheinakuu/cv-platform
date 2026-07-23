import { Request, Response } from 'express';
import { z } from 'zod';
import { getPageParams } from '../../shared/pagination';
import * as positionsService from './positions.service';

export async function list(req: Request, res: Response) {
  res.json(await positionsService.listPositions(getPageParams(req)));
}

export async function get(req: Request, res: Response) {
  res.json(await positionsService.getPosition(req.params.id));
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

const attributesSchema = z.object({ attributeIds: z.array(z.string().uuid()) });

export async function setAttributes(req: Request, res: Response) {
  const { attributeIds } = attributesSchema.parse(req.body);
  await positionsService.setPositionAttributes(req.params.id, attributeIds);
  res.status(204).end();
}
