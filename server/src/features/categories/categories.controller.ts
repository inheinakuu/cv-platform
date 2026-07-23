import { Request, Response } from 'express';
import { z } from 'zod';
import * as categoriesService from './categories.service';

export async function list(_req: Request, res: Response) {
  res.json(await categoriesService.listCategories());
}

const createSchema = z.object({ name: z.string().min(1) });

export async function create(req: Request, res: Response) {
  const { name } = createSchema.parse(req.body);
  const category = await categoriesService.createCategory(name);
  res.status(201).json(category);
}
