import { Request, Response } from 'express';
import { z } from 'zod';
import * as cvService from './cv.service';
import * as likesService from '../likes/likes.service';
import { Role } from '@prisma/client';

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
  const cv = await cvService.getCvForViewer(req.params.id, req.user!);
  const dto = await cvService.generateCvView(cv.id);

  // Like info is only meaningful to a Recruiter/Admin viewer — candidates never
  // see who liked their own CV, so we skip the extra query for them entirely.
  if (req.user!.role !== Role.CANDIDATE) {
    const likeStatus = await likesService.getLikeStatus(cv.id, req.user!.id);
    res.json({ ...dto, ...likeStatus });
    return;
  }

  res.json(dto);
}

export async function publish(req: Request, res: Response) {
  await cvService.publishCv(req.params.id, req.user!.id);
  res.status(204).end();
}

export async function remove(req: Request, res: Response) {
  if (req.user!.role === Role.ADMIN) {
    await cvService.deleteCvAsAdmin(req.params.id);
  } else {
    await cvService.deleteOwnCv(req.params.id, req.user!.id);
  }
  res.status(204).end();
}

export async function listForPosition(req: Request, res: Response) {
  res.json(await cvService.listCvsForPosition(req.params.positionId));
}
