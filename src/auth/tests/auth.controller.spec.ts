import { Test, type TestingModule } from '@nestjs/testing';
import { AuthController } from '../auth.controller';
import { AuthService } from '../auth.service';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { type Response, type Request } from 'express';
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from '../constants/cookie.constants';
import { UnauthorizedException } from '@nestjs/common';

describe('AuthController', () => {
  let controller: AuthController;

  const mockAuthService = {
    login: jest.fn(),
    refresh: jest.fn(),
    logout: jest.fn(),
  };

  const configMock = {
    NODE_ENV: 'test',
    JWT_ACCESS_TOKEN_EXPIRES_IN: '1h',
    REFRESH_TOKEN_EXPIRES_IN: 7,
    COOKIE_DOMAIN: 'localhost',
  } as const;

  const mockConfigService = {
    get: jest.fn(<T = unknown>(key: string): T => {
      return configMock[key as keyof typeof configMock] as unknown as T;
    }),
  };

  const mockResponse = () => ({
    cookie: jest.fn(),
    clearCookie: jest.fn(),
  });

  const mockPrismaService = {
    clinicUser: {
      findMany: jest.fn().mockResolvedValue([]),
    },
  };

  const mockJwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
    verifyAsync: jest.fn(),
  };

  const mockRequest = (cookies = {}) => ({
    cookies,
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [AuthService, ConfigService, JwtService, PrismaService],
    })
      .overrideProvider(AuthService)
      .useValue(mockAuthService)
      .overrideProvider(ConfigService)
      .useValue(mockConfigService)
      .overrideProvider(JwtService)
      .useValue(mockJwtService)
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('login', () => {
    it('should set cookies and return success message', async () => {
      const res = mockResponse() as unknown as Response;
      const dto = { email: 'test@test.com', password: '123456' };
      const tokens = { accessToken: 'access', refreshToken: 'refresh' };
      mockAuthService.login.mockResolvedValue(tokens);

      const result = await controller.login(dto, res);

      expect(result).toEqual({ data: null, message: 'Login successful' });
      expect(res.cookie).toHaveBeenCalledWith(ACCESS_TOKEN_COOKIE, tokens.accessToken, expect.any(Object));
      expect(res.cookie).toHaveBeenCalledWith(REFRESH_TOKEN_COOKIE, tokens.refreshToken, expect.any(Object));
    });
  });

  describe('refresh', () => {
    it('should throw UnauthorizedException if no refresh token', async () => {
      const req = mockRequest();
      const res = mockResponse() as unknown as Response;

      await expect(controller.refresh(req as unknown as Request, res)).rejects.toThrow(UnauthorizedException);
    });

    it('should set new access token cookie', async () => {
      const req = mockRequest({ [REFRESH_TOKEN_COOKIE]: 'refresh' });
      const res = mockResponse() as unknown as Response;
      mockAuthService.refresh.mockResolvedValue('newAccess');

      const result = await controller.refresh(req as unknown as Request, res);

      expect(result).toEqual({ data: null, message: 'Token refreshed' });
      expect(res.cookie).toHaveBeenCalledWith(ACCESS_TOKEN_COOKIE, 'newAccess', expect.any(Object));
    });
  });

  describe('logout', () => {
    it('should clear cookies and call logout service', async () => {
      const req = mockRequest({ [REFRESH_TOKEN_COOKIE]: 'refresh' });
      const res = mockResponse() as unknown as Response;

      const result = await controller.logout(req as unknown as Request, res);

      expect(mockAuthService.logout).toHaveBeenCalledWith('refresh');
      expect(res.clearCookie).toHaveBeenCalledWith(ACCESS_TOKEN_COOKIE, expect.any(Object));
      expect(res.clearCookie).toHaveBeenCalledWith(REFRESH_TOKEN_COOKIE, expect.any(Object));
      expect(result).toEqual({ data: null, message: 'Logout successful' });
    });
    it('should handle logout when no refresh token', async () => {
      const req = { cookies: {} } as unknown as Request;
      const res = mockResponse() as unknown as Response;

      mockAuthService.logout.mockClear();

      const result = await controller.logout(req, res);

      expect(mockAuthService.logout).not.toHaveBeenCalled();
      expect(res.clearCookie).toHaveBeenCalledTimes(2);
      expect(result).toEqual({ data: null, message: 'Logout successful' });
    });
  });
});
