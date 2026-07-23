import { Request, Response } from 'express';
import { z } from 'zod';
import * as discussionsService from './discussions.service';

export async function list(req: Request, res: Response) {
  const after = typeof req.query.after === 'string' ? new Date(req.query.after) : undefined;
  res.json(await discussionsService.listMessages(req.params.positionId, after));
}

const postSchema = z.object({ body: z.string().min(1) });

export async function post(req: Request, res: Response) {
  const { body } = postSchema.parse(req.body);
  const message = await discussionsService.postMessage(req.params.positionId, req.user!.id, body);
  res.status(201).json(message);
}
