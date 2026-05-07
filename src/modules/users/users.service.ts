import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../infra/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as argon2 from 'argon2';
import { Prisma, Role } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        clinics: {
          select: {
            clinic: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { clinics, ...rest } = user;

    return {
      ...rest,
      clinic: clinics[0]?.clinic || null,
    };
  }

  async createUser(dto: CreateUserDto) {
    const hashedPassword = await argon2.hash(dto.password);

    if (dto.role === Role.DOCTOR && !dto.clinicId) {
      throw new BadRequestException('clinicId is required for doctor');
    }

    if (dto.role !== Role.DOCTOR && dto.clinicId) {
      throw new BadRequestException('clinicId should be provided only for doctors');
    }

    const { clinicId: _clinicId, ...userData } = dto;

    const data = {
      ...userData,
      role: dto.role ?? Role.DOCTOR,
      password: hashedPassword,
      ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
    };

    try {
      return await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data,
        });

        if (user.role === Role.DOCTOR && dto.clinicId) {
          await tx.clinicUser.create({
            data: {
              clinicId: dto.clinicId,
              userId: user.id,
            },
          });
        }

        return user;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('A user with this email already exists');
      }
      throw error;
    }
  }

  async getUsers(query: {
    page?: number;
    limit?: number;
    role?: Role;
    search?: string;
    sortBy?: 'firstName' | 'lastName' | 'email' | 'createdDate' | 'updatedDate';
    sortOrder?: 'asc' | 'desc';
  }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {
      role: query.role ?? Role.DOCTOR,
      ...(query.search
        ? {
            OR: [
              { firstName: { contains: query.search, mode: Prisma.QueryMode.insensitive } },
              { lastName: { contains: query.search, mode: Prisma.QueryMode.insensitive } },
              { email: { contains: query.search, mode: Prisma.QueryMode.insensitive } },
            ],
          }
        : {}),
    };

    const orderBy: Prisma.UserOrderByWithRelationInput = query.sortBy
      ? { [query.sortBy]: query.sortOrder ?? 'desc' }
      : { createdDate: 'desc' };

    const [users, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          role: true,
          createdDate: true,
          updatedDate: true,
          clinics: {
            select: {
              clinic: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users: users.map((user) => {
        const { clinics, ...rest } = user;
        return {
          ...rest,
          clinic: clinics[0]?.clinic || null,
        };
      }),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateUser(id: string, dto: UpdateUserDto) {
    await this.ensureUserExists(id);

    const { clinicId, ...rest } = dto;
    const data: Prisma.UserUpdateInput = { ...rest };

    if (dto.password) {
      data.password = await argon2.hash(dto.password);
    }

    if (dto.phone === '') {
      data.phone = null;
    }

    if (clinicId) {
      data.clinics = {
        deleteMany: {},
        create: { clinic: { connect: { id: clinicId } } },
      };
    }

    return this.prisma.user.update({
      where: { id },
      data: data,
    });
  }

  async deleteUser(id: string, currentUserId: string) {
    if (id === currentUserId) {
      throw new ForbiddenException('You cannot delete yourself');
    }

    await this.ensureUserExists(id);

    return this.prisma.user.delete({
      where: { id },
    });
  }

  private async ensureUserExists(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Doctor not found');
    }

    return user;
  }
}