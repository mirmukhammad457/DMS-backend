import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';
import { JwtAuthGuard } from '#/auth/guards/jwt-auth.guard';
import { BaseSuccessResponse } from '#/shared/types/response.type';
import { User } from '@prisma/client';
import { GetUsersQueryDto } from './dto/get-users-query.dto';
import { CurrentUser } from '#/shared/decorators/current-user.decorator';

import {
  ApiUsersController,
  ApiCreateUser,
  ApiGetUsers,
  ApiUpdateUser,
  ApiDeleteUser,
} from './decorators/users-api-docs.decorator';

@ApiUsersController()
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPERADMIN')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @Roles('SUPERADMIN', 'DOCTOR')
  async getMe(@CurrentUser('id') userId: string) {
    const data = await this.usersService.getMe(userId);
    return { data, message: 'Current user retrieved' };
  }

  @ApiCreateUser()
  @Post()
  async createUser(@Body() dto: CreateUserDto): Promise<BaseSuccessResponse<User>> {
    const user = await this.usersService.createUser(dto);
    return {
      data: user,
      message: 'User created successfully',
    };
  }

  @ApiGetUsers()
  @Get()
  async getUsers(@Query() query: GetUsersQueryDto): Promise<BaseSuccessResponse<UserResponseDto[]>> {
    const result = await this.usersService.getUsers(query);
    return {
      data: result.users,
      message: 'Users retrieved successfully',
      metadata: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    };
  }

  @ApiUpdateUser()
  @Patch(':id')
  async updateUser(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateUserDto,
  ): Promise<BaseSuccessResponse<User>> {
    const user = await this.usersService.updateUser(id, dto);
    return {
      data: user,
      message: 'User updated successfully',
    };
  }

  @ApiDeleteUser()
  @Delete(':id')
  async deleteUser(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser('id') currentUserId: string,
  ): Promise<BaseSuccessResponse<User>> {
    const user = await this.usersService.deleteUser(id, currentUserId);
    return {
      data: user,
      message: 'User deleted successfully',
    };
  }
}
