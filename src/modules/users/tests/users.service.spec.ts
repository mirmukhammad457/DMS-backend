import { Test, type TestingModule } from '@nestjs/testing';
import { UsersService } from '../users.service';
import { PrismaService } from '../../../infra/prisma/prisma.service';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import * as argon2 from 'argon2';
import { type CreateUserDto } from '../dto/create-user.dto';
import { type UpdateUserDto } from '../dto/update-user.dto';

jest.mock('argon2');

describe('UsersService', () => {
  let service: UsersService;

  const mockPrisma = {
    user: {
      create: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
    },
    clinicUser: {
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create user with hashed password', async () => {
    (argon2.hash as jest.Mock).mockResolvedValue('hashed-password');

    const dto: CreateUserDto = {
      email: 'test@test.com',
      password: '123456',
      role: Role.DOCTOR,
      clinicId: 'clinic-1',
    } as CreateUserDto;

    mockPrisma.$transaction.mockImplementation(
      (callback: (tx: { user: { create: jest.Mock }; clinicUser: { create: jest.Mock } }) => unknown) => {
        const tx = {
          user: {
            create: jest.fn().mockResolvedValue({
              id: '1',
              email: dto.email,
              role: dto.role,
            }),
          },
          clinicUser: {
            create: jest.fn(),
          },
        };

        return callback(tx);
      },
    );

    const result = await service.createUser(dto);

    expect(argon2.hash).toHaveBeenCalledWith('123456');
    expect(result).toEqual({
      id: '1',
      email: dto.email,
      role: dto.role,
    });
  });

  it('should return paginated users', async () => {
    const users = [{ id: '1', clinics: [] }];

    mockPrisma.$transaction.mockResolvedValue([users, 1]);

    const result = await service.getUsers({
      role: Role.DOCTOR,
    });

    expect(result).toEqual({
      users: [{ id: '1', clinic: null }],
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    });
  });

  it('should update user with hashed password if provided', async () => {
    (argon2.hash as jest.Mock).mockResolvedValue('new-hash');

    mockPrisma.user.findUnique.mockResolvedValue({ id: '1' });
    mockPrisma.user.update.mockResolvedValue({ id: '1' });

    const result = await service.updateUser('1', {
      password: 'newpass',
    } as UpdateUserDto);

    expect(argon2.hash).toHaveBeenCalledWith('newpass');
    expect(mockPrisma.user.update).toHaveBeenCalled();
    expect(result).toEqual({ id: '1' });
  });

  it('should throw NotFoundException if user does not exist on update', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);

    await expect(service.updateUser('1', {} as UpdateUserDto)).rejects.toThrow(NotFoundException);
  });

  it('should delete user', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: '1' });
    mockPrisma.user.delete.mockResolvedValue({ id: '1' });

    const result = await service.deleteUser('1', 'admin-id');

    expect(mockPrisma.user.delete).toHaveBeenCalledWith({
      where: { id: '1' },
    });
    expect(result).toEqual({ id: '1' });
  });

  it('should throw ForbiddenException if deleting yourself', async () => {
    await expect(service.deleteUser('1', '1')).rejects.toThrow(ForbiddenException);
  });

  it('should throw NotFoundException if user not found on delete', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);

    await expect(service.deleteUser('1', 'admin-id')).rejects.toThrow(NotFoundException);
  });
});
