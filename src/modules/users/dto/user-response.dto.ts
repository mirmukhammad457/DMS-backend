import { Role } from '@prisma/client';

export class UserResponseDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  role: Role;
  createdDate: Date;
  updatedDate: Date;
}
