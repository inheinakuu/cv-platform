import { User as PrismaUser } from '@prisma/client';

// Passport's own type augmentation declares `Express.Request.user` in terms of
// `Express.User` — extending that interface (rather than redeclaring Request)
// keeps both compatible instead of conflicting.
declare global {
  namespace Express {
    // eslint-disable-next-line @typescript-eslint/no-empty-interface
    interface User extends PrismaUser {}
  }
}
