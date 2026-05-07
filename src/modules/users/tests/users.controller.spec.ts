import { Test, type TestingModule } from '@nestjs/testing';
import { UsersController } from '../users.controller';
import { UsersService } from '../users.service';
import { JwtAuthGuard } from '#/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { type CreateUserDto } from '../dto/create-user.dto';
import { type GetUsersQueryDto } from '../dto/get-users-query.dto';
import { type UpdateUserDto } from '../dto/update-user.dto';

describe('UsersController', () => {
  let controller: UsersController;

  const mockUsersService = {
    createUser: jest.fn(),
    getUsers: jest.fn(),
    updateUser: jest.fn(),
    deleteUser: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    controller = module.get<UsersController>(UsersController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should create user and return success response', async () => {
    const user = { id: '1', email: 'test@test.com' };

    mockUsersService.createUser.mockResolvedValue(user);

    const result = await controller.createUser({} as CreateUserDto);

    expect(result).toEqual({
      data: user,
      message: 'User created successfully',
    });
  });

  it('should return users list', async () => {
    const users = [{ id: '1' }];

    mockUsersService.getUsers.mockResolvedValue({
      users,
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    });

    const result = await controller.getUsers({} as GetUsersQueryDto);

    expect(result).toEqual({
      data: users,
      message: 'Users retrieved successfully',
      metadata: {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
      },
    });
  });

  it('should update user and return success response', async () => {
    const user = { id: '1' };

    mockUsersService.updateUser.mockResolvedValue(user);

    const result = await controller.updateUser('1', {} as UpdateUserDto);

    expect(result).toEqual({
      data: user,
      message: 'User updated successfully',
    });
  });

  it('should delete user and return success response', async () => {
    const user = { id: '1' };

    mockUsersService.deleteUser.mockResolvedValue(user);

    const result = await controller.deleteUser('1', 'admin-id');

    expect(result).toEqual({
      data: user,
      message: 'User deleted successfully',
    });
  });
});
