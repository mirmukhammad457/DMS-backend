import { Controller, Post, Body, Res } from '@nestjs/common';
import { PatientAuthService } from './patient-auth.service';
import { PatientLoginDto } from './dto/patientLoginDto';
import { Response } from 'express';
import { BaseSuccessResponse } from '#/shared/types/response.type';
import ms from 'ms';
import { ConfigService } from '@nestjs/config';
import { type EnvConfig } from '#/shared/configs/env.config';
import { ACCESS_TOKEN_COOKIE } from '#/auth/constants/cookie.constants';

@Controller('patient')
export class PatientAuthController {
  constructor(
    private readonly patientService: PatientAuthService,
    private readonly configService: ConfigService<EnvConfig, true>,
  ) {}

  @Post('auth')
  async auth(
    @Body() dto: PatientLoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<BaseSuccessResponse<string>> {
    const patient = await this.patientService.login(dto);

    this.setAccessTokenCookie(res, patient.accessToken);

    return { data: patient.phoneNumber, message: 'Login successful' };
  }

  private get isProduction(): boolean {
    return this.configService.get('NODE_ENV', { infer: true }) === 'production';
  }

  private setAccessTokenCookie(res: Response, token: string): void {
    const jwtExpiresIn = this.configService.get('JWT_ACCESS_TOKEN_EXPIRES_IN', { infer: true });
    const maxAge = ms(jwtExpiresIn as ms.StringValue);

    res.cookie(ACCESS_TOKEN_COOKIE, token, {
      httpOnly: true,
      secure: this.isProduction,
      sameSite: this.isProduction ? 'strict' : 'lax',
      path: '/',
      maxAge,
      domain: this.configService.get('COOKIE_DOMAIN', { infer: true }),
    });
  }
}
