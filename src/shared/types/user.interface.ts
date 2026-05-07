import type { Role } from '@prisma/client';
import type { Request } from 'express';

export interface UserFromRequest extends Request {
  user: {
    id: string;
    email: string;
    role: Role;
  };
}
