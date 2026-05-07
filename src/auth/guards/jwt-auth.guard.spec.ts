import { JwtAuthGuard } from './jwt-auth.guard';
import { type JwtService } from '@nestjs/jwt';
import { type ConfigService } from '@nestjs/config';
import { UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import { ACCESS_TOKEN_COOKIE } from '../constants/cookie.constants';
import { type EnvConfig } from '#/shared/configs/env.config';

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;

  const mockJwtService = {
    verifyAsync: jest.fn(),
  };

  const mockConfigService: ConfigService<EnvConfig, true> = {
    get: jest.fn().mockReturnValue('secret'),
  } as unknown as ConfigService<EnvConfig, true>;

  const mockExecutionContext = (cookies: Record<string, string> = {}) =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({
          cookies,
          user: undefined,
        }),
      }),
    }) as unknown as ExecutionContext;

  beforeEach(() => {
    guard = new JwtAuthGuard(mockJwtService as unknown as JwtService, mockConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should throw UnauthorizedException if no token', async () => {
    const context = mockExecutionContext();

    await expect(guard.canActivate(context)).rejects.toThrow(UnauthorizedException);
  });

  it('should throw UnauthorizedException if token is invalid', async () => {
    const context = mockExecutionContext({ [ACCESS_TOKEN_COOKIE]: 'invalidToken' });
    mockJwtService.verifyAsync.mockRejectedValue(new Error('Invalid'));

    await expect(guard.canActivate(context)).rejects.toThrow(UnauthorizedException);
  });

  it('should return true and attach user if token is valid', async () => {
    const fakePayload = { sub: '1', email: 'a@b.com', role: 'USER' };
    const request = { cookies: { [ACCESS_TOKEN_COOKIE]: 'token' }, user: undefined };
    const context = {
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;

    mockJwtService.verifyAsync.mockResolvedValue(fakePayload);

    const result = await guard.canActivate(context);

    expect(result).toBe(true);
    expect(request.user).toEqual(fakePayload);
    expect(mockJwtService.verifyAsync).toHaveBeenCalledWith('token', { secret: 'secret' });
  });
});
