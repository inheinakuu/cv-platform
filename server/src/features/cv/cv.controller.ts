import { Request, Response } from 'express';
import { z } from 'zod';
import * as cvService from './cv.service';

export async function list(req: Request, res: Response) {
  res.json(await cvService.listOwnCvs(req.user!.id));
}

const createSchema = z.object({ positionId: z.string().uuid() });

export async function create(req: Request, res: Response) {
  const { positionId } = createSchema.parse(req.body);
  const cv = await cvService.createCv(req.user!.id, positionId);
  res.status(201).json(cv);
}

export async function view(req: Request, res: Response) {
  await cvService.getOwnCvOrThrow(req.params.id, req.user!.id);
  res.json(await cvService.generateCvView(req.params.id));
}

export async function remove(req: Request, res: Response) {
  await cvService.deleteOwnCv(req.params.id, req.user!.id);
  res.status(204).end();
}
