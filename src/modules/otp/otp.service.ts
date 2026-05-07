import { Injectable, BadRequestException } from '@nestjs/common';
import NodeCache from 'node-cache';
import { PrismaService } from '../../infra/prisma/prisma.service';
import { TelegramService } from '../../telegram/services/telegram.service';
import { OTP_TTL } from './constants/ttl.constant';

@Injectable()
export class OtpService {
  private readonly cache: NodeCache = new NodeCache({
    stdTTL: OTP_TTL,
    checkperiod: 60,
  });

  constructor(
    private readonly prisma: PrismaService,
    private readonly telegramService: TelegramService,
  ) {}

  async sendOtp(phoneNumber: string) {
    const existingOtp = this.cache.get(phoneNumber);

    if (existingOtp) {
      throw new BadRequestException('OTP already sent. Please wait before requesting a new one.');
    }

    const telegramUser = await this.prisma.telegramBot.findUnique({
      where: { phoneNumber },
    });

    if (!telegramUser) {
      throw new BadRequestException('Telegram is not linked to this phone number');
    }

    const otp = this.generateOtp();

    this.cache.set(phoneNumber, otp);

    await this.telegramService.sendMessage(Number(telegramUser.chatId), `Your one time password is: ${otp}`);

    return {
      message: 'OTP sent successfully',
    };
  }

  verifyOtp(phoneNumber: string, otp: string) {
    const storedOtp = this.cache.get<string>(phoneNumber);

    if (!storedOtp) return false;

    if (storedOtp !== otp) return false;

    this.cache.del(phoneNumber);
    return true;
  }

  private generateOtp(): string {
    return String(Math.floor(1000 + Math.random() * 9000));
  }
}
