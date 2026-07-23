import { Request, Response } from 'express';
import { z } from 'zod';
import * as projectsService from './projects.service';

export async function list(req: Request, res: Response) {
  res.json(await projectsService.listOwnProjects(req.user!.id));
}

const projectSchema = z.object({
  name: z.string().min(1),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional(),
  description: z.string(),
  tagNames: z.array(z.string().min(1)).default([]),
});

export async function create(req: Request, res: Response) {
  const input = projectSchema.parse(req.body);
  const project = await projectsService.createProject(req.user!.id, input);
  res.status(201).json(project);
}

const updateSchema = projectSchema.extend({ version: z.number().int().nonnegative() });

export async function update(req: Request, res: Response) {
  const input = updateSchema.parse(req.body);
  await projectsService.updateProject({
    id: req.params.id,
    candidateId: req.user!.id,
    expectedVersion: input.version,
    ...input,
  });
  res.status(204).end();
}

export async function remove(req: Request, res: Response) {
  await projectsService.deleteProject(req.params.id, req.user!.id);
  res.status(204).end();
}
