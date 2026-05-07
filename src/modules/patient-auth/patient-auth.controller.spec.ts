import { Test, type TestingModule } from '@nestjs/testing';
import { PatientAuthController } from './patient-auth.controller';
import { PatientAuthService } from './patient-auth.service';
import { ConfigService } from '@nestjs/config';
import { type Response } from 'express';
import { ACCESS_TOKEN_COOKIE } from '#/auth/constants/cookie.constants';
import { type PatientLoginDto } from './dto/patientLoginDto';

describe('PatientAuthController', () => {
  let controller: PatientAuthController;
  let patientService: jest.Mocked<PatientAuthService>;
  let configService: jest.Mocked<ConfigService>;

  const mockResponse = (): Response => {
    return {
      cookie: jest.fn(),
    } as unknown as Response;
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PatientAuthController],
      providers: [
        {
          provide: PatientAuthService,
          useValue: {
            login: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get(PatientAuthController);
    patientService = module.get(PatientAuthService);
    configService = module.get(ConfigService);
  });

  describe('auth', () => {
    it('should login, set cookie and return success response', async () => {
      const dto: PatientLoginDto = {
        phoneNumber: '+998901234567',
        otp: '1234',
      };

      const accessToken = 'mocked-token';

      patientService.login.mockResolvedValue({
        accessToken,
        phoneNumber: dto.phoneNumber,
      });

      configService.get.mockImplementation((key: string) => {
        switch (key) {
          case 'NODE_ENV':
            return 'development';
          case 'JWT_ACCESS_TOKEN_EXPIRES_IN':
            return '1h';
          case 'COOKIE_DOMAIN':
            return 'localhost';
          default:
            return null;
        }
      });

      const res = mockResponse();

      const result = await controller.auth(dto, res);

      expect(patientService.login).toHaveBeenCalledWith(dto);

      expect(res.cookie).toHaveBeenCalledWith(
        ACCESS_TOKEN_COOKIE,
        accessToken,
        expect.objectContaining({
          httpOnly: true,
          secure: false,
          sameSite: 'lax',
          path: '/',
          maxAge: expect.any(Number),
          domain: 'localhost',
        }),
      );

      expect(result).toEqual({
        data: dto.phoneNumber,
        message: 'Login successful',
      });
    });
  });
});
