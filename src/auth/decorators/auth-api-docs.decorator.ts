import { applyDecorators } from '@nestjs/common';
import { ApiBody, ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiSuccess } from '#/swagger/success.decorator';
import { LoginDto } from '../dto/login.dto';
import { REFRESH_TOKEN_COOKIE } from '../constants/cookie.constants';

export function ApiAuthController() {
  return applyDecorators(ApiTags('Auth'));
}

export function ApiLogin() {
  return applyDecorators(
    ApiOperation({ summary: 'superadmin login' }),
    ApiBody({ type: LoginDto }),
    ApiSuccess({ nullableData: true }),
  );
}

export function ApiRefresh() {
  return applyDecorators(
    ApiOperation({ summary: 'refresh access token using refresh cookie' }),
    ApiCookieAuth(REFRESH_TOKEN_COOKIE),
    ApiSuccess({ nullableData: true }),
  );
}

export function ApiLogout() {
  return applyDecorators(
    ApiOperation({ summary: 'logout superadmin' }),
    ApiCookieAuth(REFRESH_TOKEN_COOKIE),
    ApiSuccess({ nullableData: true }),
  );
}
