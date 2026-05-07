import { Body, Controller, HttpCode, HttpStatus, Post, Req, Res, UnauthorizedException } from '@nestjs/common';
import ms from 'ms';
import { ConfigService } from '@nestjs/config';
import { type Request, type Response } from 'express';
import { type EnvConfig } from '#/shared/configs/env.config';
import { type BaseSuccessResponse } from '#/shared/types/response.type';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { ApiAuthController, ApiLogin, ApiLogout, ApiRefresh } from './decorators/auth-api-docs.decorator';
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from './constants/cookie.constants';

@ApiAuthController()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService<EnvConfig, true>,
  ) {}

  @ApiLogin()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response): Promise<BaseSuccessResponse<null>> {
    const tokens = await this.authService.login(dto);

    this.setAccessTokenCookie(res, tokens.accessToken);
    this.setRefreshTokenCookie(res, tokens.refreshToken);

    return { data: null, message: 'Login successful' };
  }

  @ApiRefresh()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<BaseSuccessResponse<null>> {
    const refreshToken = req.cookies[REFRESH_TOKEN_COOKIE] as string | undefined;

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token not found');
    }

    const accessToken = await this.authService.refresh(refreshToken);

    this.setAccessTokenCookie(res, accessToken);

    return { data: null, message: 'Token refreshed' };
  }

  @ApiLogout()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<BaseSuccessResponse<null>> {
    const refreshToken = req.cookies[REFRESH_TOKEN_COOKIE] as string | undefined;
    if (refreshToken) {
      await this.authService.logout(refreshToken);
    }

    res.clearCookie(ACCESS_TOKEN_COOKIE, {
      path: '/',
      domain: this.configService.get('COOKIE_DOMAIN', { infer: true }),
    });
    res.clearCookie(REFRESH_TOKEN_COOKIE, {
      path: '/auth',
      domain: this.configService.get('COOKIE_DOMAIN', { infer: true }),
    });

    return { data: null, message: 'Logout successful' };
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

  private setRefreshTokenCookie(res: Response, token: string): void {
    const days = this.configService.get('REFRESH_TOKEN_EXPIRES_IN', { infer: true });
    const maxAge = ms(`${days}d` as ms.StringValue);

    res.cookie(REFRESH_TOKEN_COOKIE, token, {
      httpOnly: true,
      secure: this.isProduction,
      sameSite: this.isProduction ? 'strict' : 'lax',
      path: '/auth',
      maxAge,
      domain: this.configService.get('COOKIE_DOMAIN', { infer: true }),
    });
  }
}
