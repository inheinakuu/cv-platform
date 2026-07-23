import { Request, Response } from 'express';
import * as likesService from './likes.service';

export async function like(req: Request, res: Response) {
  await likesService.like(req.params.cvId, req.user!.id);
  res.status(204).end();
}

export async function unlike(req: Request, res: Response) {
  await likesService.unlike(req.params.cvId, req.user!.id);
  res.status(204).end();
}
