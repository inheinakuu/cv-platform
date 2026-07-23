import { Request, Response } from 'express';
import { Role } from '@prisma/client';
import * as searchService from './search.service';

export async function search(req: Request, res: Response) {
  const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (!query) {
    res.json({ positions: [], candidates: [], cvs: [] });
    return;
  }

  const positions = await searchService.searchPositions(query);

  // Candidate/CV search is only meaningful (and only permitted) for
  // Recruiters/Admins — guests and candidates get positions-only results (req #26).
  const isStaff = req.user?.role === Role.RECRUITER || req.user?.role === Role.ADMIN;
  const [candidates, cvs] = isStaff
    ? await Promise.all([searchService.searchCandidates(query), searchService.searchCvs(query)])
    : [[], []];

  res.json({ positions, candidates, cvs });
}
