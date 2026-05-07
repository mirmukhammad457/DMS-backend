import { Test, type TestingModule } from '@nestjs/testing';
import { OtpService } from './otp.service';
import { PrismaService } from '../../infra/prisma/prisma.service';
import { TelegramService } from '../../telegram/services/telegram.service';
import { BadRequestException } from '@nestjs/common';
import type NodeCache from 'node-cache';

describe('OtpService', () => {
  let service: OtpService;
  let _prisma: PrismaService;
  let _telegramService: TelegramService;

  const mockPrismaService = {
    telegramBot: {
      findUnique: jest.fn(),
    },
  };

  const mockTelegramService = {
    sendMessage: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OtpService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: TelegramService, useValue: mockTelegramService },
      ],
    }).compile();

    service = module.get<OtpService>(OtpService);
    _prisma = module.get<PrismaService>(PrismaService);
    _telegramService = module.get<TelegramService>(TelegramService);

    jest.clearAllMocks();
  });

  const getCache = () => service as unknown as { cache: NodeCache };

  describe('sendOtp', () => {
    it('should send OTP successfully', async () => {
      mockPrismaService.telegramBot.findUnique.mockResolvedValue({ chatId: '12345' });

      const response = await service.sendOtp('+998333864175');

      expect(mockPrismaService.telegramBot.findUnique).toHaveBeenCalledWith({
        where: { phoneNumber: '+998333864175' },
      });
      expect(mockTelegramService.sendMessage).toHaveBeenCalled();
      expect(response).toEqual({ message: 'OTP sent successfully' });
    });

    it('should throw if OTP already exists in cache', async () => {
      getCache().cache.set('+998333864175', '1234');

      await expect(service.sendOtp('+998333864175')).rejects.toThrow(BadRequestException);
    });

    it('should throw if Telegram user not found', async () => {
      mockPrismaService.telegramBot.findUnique.mockResolvedValue(null);

      await expect(service.sendOtp('+998333864175')).rejects.toThrow(BadRequestException);
    });
  });

  describe('verifyOtp', () => {
    it('should verify OTP successfully', () => {
      getCache().cache.set('+998333864175', '1234');

      const response = service.verifyOtp('+998333864175', '1234');

      expect(response).toBe(true);
      expect(getCache().cache.get('+998333864175')).toBeUndefined();
    });

    it('should return false if OTP not found', () => {
      const response = service.verifyOtp('+998333864175', '1234');

      expect(response).toBe(false);
    });

    it('should return false if OTP is invalid', () => {
      getCache().cache.set('+998333864175', '5678');

      const response = service.verifyOtp('+998333864175', '1234');

      expect(response).toBe(false);
    });
  });
});
