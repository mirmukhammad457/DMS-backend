import { type AuthenticatedRequest } from '#/auth/types/authenticated-request.type';
import { createParamDecorator, type ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator((data: 'id' | 'role' | 'email' | undefined, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
  const user = request.user;

  if (!user) return undefined;

  const normalizedUser = {
    id: user.sub,
    role: user.role,
    email: user.email,
  };

  return data === undefined ? normalizedUser : normalizedUser[data];
});
