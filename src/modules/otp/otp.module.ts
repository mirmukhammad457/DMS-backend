import { Module } from '@nestjs/common';
import { OtpController } from './otp.controller';
import { OtpService } from './otp.service';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { TelegramService } from '#/telegram/services/telegram.service';

@Module({
  controllers: [OtpController],
  providers: [OtpService, PrismaService, TelegramService],
  exports: [OtpService],
})
export class OtpModule {}
