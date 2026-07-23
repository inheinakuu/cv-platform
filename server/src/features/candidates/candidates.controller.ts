import { Request, Response } from 'express';
import * as candidatesService from './candidates.service';

export async function getPublicProfile(req: Request, res: Response) {
  res.json(await candidatesService.getPublicProfile(req.params.id));
}

export async function listPublicCvs(req: Request, res: Response) {
  res.json(await candidatesService.listPublicCvs(req.params.id));
}
