import { Test, type TestingModule } from '@nestjs/testing';
import { OtpController } from './otp.controller';
import { OtpService } from './otp.service';
import { type SendOtpDto } from './dto/send-otp.dto';
import { type PatientLoginDto } from '../patient-auth/dto/patientLoginDto';

describe('PatientController', () => {
  let controller: OtpController;

  const mockOtpService = {
    sendOtp: jest.fn(),
    verifyOtp: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OtpController],
      providers: [
        {
          provide: OtpService,
          useValue: mockOtpService,
        },
      ],
    }).compile();

    controller = module.get<OtpController>(OtpController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('sendOtp', () => {
    it('should call otpService.sendOtp with correct phone number', async () => {
      const dto: SendOtpDto = { phoneNumber: '+998333864175' };
      const result = { success: true };
      mockOtpService.sendOtp.mockReturnValue(result);

      const response = await controller.sendOtp(dto);

      expect(mockOtpService.sendOtp).toHaveBeenCalledWith(dto.phoneNumber);
      expect(response).toBe(result);
    });
  });

  it('should call otpService.verifyOtp with correct phone number and otp', () => {
    const dto: PatientLoginDto = {
      phoneNumber: '+998333864175',
      otp: '1234',
    };

    mockOtpService.verifyOtp.mockReturnValue(true);

    const response = controller.verifyOtp(dto);

    expect(mockOtpService.verifyOtp).toHaveBeenCalledWith(dto.phoneNumber, dto.otp);

    expect(response).toBe(true);
  });
});
