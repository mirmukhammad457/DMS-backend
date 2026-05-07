import { Test, type TestingModule } from '@nestjs/testing';
import { AuthService } from '../auth.service';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import * as crypto from 'node:crypto';

jest.mock('argon2');

jest.mock('node:crypto', () => {
  const actual = jest.requireActual<typeof crypto>('node:crypto');

  return {
    ...actual,
    randomBytes: jest.fn(),
  };
});

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: JwtService;

  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
    },
    refreshToken: {
      findUnique: jest.fn(),
      create: jest.fn(),
      deleteMany: jest.fn(),
      delete: jest.fn(),
    },
  };

  const mockJwtService = {
    signAsync: jest.fn(),
  };

  const configMock: Record<string, unknown> = {
    REFRESH_TOKEN_EXPIRES_IN: 7,
  };

  const mockConfigService = {
    get: jest.fn((key: string) => configMock[key]),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jwtService = module.get<JwtService>(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should throw UnauthorizedException if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(service.login({ email: 'a@b.com', password: '123' })).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if password invalid', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: '1', email: 'a@b.com', password: 'hash', role: 'USER' });
      (argon2.verify as jest.Mock).mockResolvedValue(false);

      await expect(service.login({ email: 'a@b.com', password: 'wrong' })).rejects.toThrow(UnauthorizedException);
    });

    it('should return tokens if credentials are valid', async () => {
      const user = { id: '1', email: 'a@b.com', password: 'hash', role: 'USER' };
      mockPrisma.user.findUnique.mockResolvedValue(user);
      (argon2.verify as jest.Mock).mockResolvedValue(true);
      jest.spyOn(jwtService, 'signAsync').mockResolvedValue('accessToken');
      (crypto.randomBytes as jest.Mock).mockReturnValue(Buffer.from('refreshToken'));

      mockPrisma.refreshToken.create.mockResolvedValue({ token: 'refreshToken' });

      const result = await service.login({ email: 'a@b.com', password: 'pass' });

      expect(result).toEqual({
        accessToken: 'accessToken',
        refreshToken: Buffer.from('refreshToken').toString('hex'),
      });
      expect(mockPrisma.refreshToken.create).toHaveBeenCalled();
    });
  });

  describe('refresh', () => {
    it('should throw UnauthorizedException if refresh token not found', async () => {
      mockPrisma.refreshToken.findUnique.mockResolvedValue(null);

      await expect(service.refresh('token')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if refresh token expired', async () => {
      const storedToken = {
        id: '1',
        token: 't',
        expiresAt: new Date(Date.now() - 1000),
        user: { id: 'u1', email: 'a@b.com', role: 'USER' },
      };
      mockPrisma.refreshToken.findUnique.mockResolvedValue(storedToken);

      await expect(service.refresh('t')).rejects.toThrow(UnauthorizedException);
      expect(mockPrisma.refreshToken.delete).toHaveBeenCalledWith({ where: { id: '1' } });
    });

    it('should return new access token if refresh token valid', async () => {
      const storedToken = {
        id: '1',
        token: 't',
        expiresAt: new Date(Date.now() + 1000),
        user: { id: 'u1', email: 'a@b.com', role: 'USER' },
      };
      mockPrisma.refreshToken.findUnique.mockResolvedValue(storedToken);
      mockJwtService.signAsync.mockResolvedValue('newAccessToken');

      const result = await service.refresh('t');

      expect(result).toBe('newAccessToken');
      expect(mockJwtService.signAsync).toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should delete refresh token', async () => {
      await service.logout('token');

      expect(mockPrisma.refreshToken.deleteMany).toHaveBeenCalledWith({ where: { token: 'token' } });
    });
  });
});
