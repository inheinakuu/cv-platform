import { Request } from 'express';

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

export interface PageParams {
  skip: number;
  take: number;
}

// Every list endpoint should read its skip/take from here rather than
// defaulting to an unbounded findMany() (req #36).
export function getPageParams(req: Request): PageParams {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, Number(req.query.pageSize) || DEFAULT_PAGE_SIZE));
  return { skip: (page - 1) * pageSize, take: pageSize };
}
