import { Request, Response } from 'express';
import * as tagsService from './tags.service';

export async function list(req: Request, res: Response) {
  const prefix = typeof req.query.prefix === 'string' ? req.query.prefix : undefined;
  res.json(await tagsService.searchTags(prefix));
}
