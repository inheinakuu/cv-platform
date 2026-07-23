import { Request, Response } from 'express';
import * as statsService from './stats.service';

export async function summary(_req: Request, res: Response) {
  res.json(await statsService.getSummary());
}

export async function tagCloud(_req: Request, res: Response) {
  res.json(await statsService.getTagCloud());
}
