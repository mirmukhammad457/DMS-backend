import { Module } from '@nestjs/common';
import { PatientAuthController } from './patient-auth.controller';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { PatientAuthService } from './patient-auth.service';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { type EnvConfig } from '#/shared/configs/env.config';
import { TelegramService } from '#/telegram/services/telegram.service';
import { OtpModule } from '../otp/otp.module';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<EnvConfig, true>) => ({
        secret: configService.get('JWT_ACCESS_TOKEN_SECRET', { infer: true }),
        signOptions: {
          expiresIn: configService.get('JWT_ACCESS_TOKEN_EXPIRES_IN', { infer: true }),
        },
      }),
    }),
    OtpModule,
  ],
  controllers: [PatientAuthController],
  providers: [PatientAuthService, TelegramService, PrismaService],
})
export class PatientAuthModule {}
