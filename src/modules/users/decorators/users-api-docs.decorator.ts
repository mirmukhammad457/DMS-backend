import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ApiSuccess } from '#/swagger/success.decorator';
import { Role } from '@prisma/client';
import { UserDto } from '../dto/user.dto';
import { UpdateUserSwaggerDto } from '../dto/update-user.swagger.dto';

export function ApiUsersController() {
  return applyDecorators(ApiTags('Users'), ApiBearerAuth('access-token'));
}

export function ApiCreateUser() {
  return applyDecorators(ApiOperation({ summary: 'Create user (SUPERADMIN)' }), ApiSuccess(UserDto, { status: 201 }));
}

export function ApiGetUsers() {
  return applyDecorators(
    ApiOperation({ summary: 'Get users list' }),
    ApiQuery({ name: 'role', required: false, enum: Role }),
    ApiSuccess(UserDto, { isArray: true }),
  );
}

export function ApiUpdateUser() {
  return applyDecorators(
    ApiOperation({ summary: 'Update user' }),
    ApiParam({ name: 'id', format: 'uuid' }),
    ApiBody({ type: UpdateUserSwaggerDto }),
    ApiSuccess(UserDto),
  );
}

export function ApiDeleteUser() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete user' }),
    ApiParam({ name: 'id', format: 'uuid' }),
    ApiSuccess(UserDto),
  );
}
