import { Test, type TestingModule } from '@nestjs/testing';
import { PatientAuthService } from './patient-auth.service';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { OtpService } from '../otp/otp.service';
import { JwtService } from '@nestjs/jwt';

type MockPrisma = {
  patient: {
    findUnique: jest.Mock;
    create: jest.Mock;
  };
};

describe('PatientAuthService', () => {
  let service: PatientAuthService;
  let prisma: MockPrisma;
  let otpService: jest.Mocked<OtpService>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PatientAuthService,
        {
          provide: PrismaService,
          useValue: {
            patient: {
              findUnique: jest.fn(),
              create: jest.fn(),
            },
          },
        },
        {
          provide: OtpService,
          useValue: {
            verifyOtp: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            signAsync: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get(PatientAuthService);
    prisma = module.get(PrismaService);
    otpService = module.get(OtpService);
    jwtService = module.get(JwtService);
  });

  const dto = {
    phoneNumber: '+998901234567',
    otp: '1234',
  };

  it('should create patient if not exists', async () => {
    otpService.verifyOtp.mockReturnValue(true);

    prisma.patient.findUnique.mockResolvedValue(null);

    const createdPatient = {
      id: 1,
      phoneNumber: dto.phoneNumber,
    };

    prisma.patient.create.mockResolvedValue(createdPatient);

    jwtService.signAsync.mockResolvedValue('mocked-token');

    const result = await service.login(dto);

    expect(prisma.patient.create).toHaveBeenCalledWith({
      data: {
        phoneNumber: dto.phoneNumber,
      },
    });

    expect(result).toEqual({
      accessToken: 'mocked-token',
      phoneNumber: dto.phoneNumber,
    });
  });
});
