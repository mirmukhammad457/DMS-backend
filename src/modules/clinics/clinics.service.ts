import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { CreateClinicDto } from './dto/create-clinic.dto';
import { UpdateClinicDto } from './dto/update-clinic.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ClinicsService {
  constructor(private readonly prisma: PrismaService) { }

  create(dto: CreateClinicDto) {
    return this.prisma.clinic.create({ data: dto });
  }

  async findAll(query: {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: 'name' | 'createdDate' | 'updatedDate';
    sortOrder?: 'asc' | 'desc';
  }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const q = query.search?.trim();

    const where: Prisma.ClinicWhereInput = q
      ? {
        OR: [
          { name: { contains: q, mode: Prisma.QueryMode.insensitive } },
          { phone: { contains: q, mode: Prisma.QueryMode.insensitive } },
        ],
      }
      : {};

    const orderBy: Prisma.ClinicOrderByWithRelationInput = query.sortBy
      ? { [query.sortBy]: (query.sortOrder ?? 'desc') as Prisma.SortOrder }
      : { createdDate: 'desc' as Prisma.SortOrder };

    const [clinics, total] = await this.prisma.$transaction([
      this.prisma.clinic.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        select: {
          id: true,
          name: true,
          latitude: true,
          longitude: true,
          phone: true,
          createdDate: true,
          updatedDate: true,
        },
      }),
      this.prisma.clinic.count({ where }),
    ]);

    return {
      clinics,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  findOne(id: string) {
    return this.ensureClinicExists(id);
  }

  async update(id: string, dto: UpdateClinicDto) {
    await this.ensureClinicExists(id);
    return this.prisma.clinic.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.ensureClinicExists(id);
    return this.prisma.clinic.delete({ where: { id } });
  }

  private async ensureClinicExists(id: string) {
    const clinic = await this.prisma.clinic.findUnique({ where: { id } });
    if (!clinic) throw new NotFoundException('Clinic not found');
    return clinic;
  }
}
