import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { CreateProcedureDto } from './dto/create-procedure.dto';
import { UpdateProcedureDto } from './dto/update-procedure.dto';

@Injectable()
export class ProceduresService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateProcedureDto) {
    return await this.prisma.procedure.create({
      data: {
        name: dto.name,
      },
    });
  }

  async findAll() {
    return await this.prisma.procedure.findMany({
      orderBy: {
        name: 'asc',
      },
    });
  }

  async findById(id: number) {
    const procedure = await this.prisma.procedure.findUnique({
      where: { id },
    });

    if (!procedure) {
      throw new NotFoundException('Procedure not found');
    }

    return procedure;
  }

  async update(id: number, dto: UpdateProcedureDto) {
    await this.findById(id);

    return await this.prisma.procedure.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: number) {
    await this.findById(id);

    return await this.prisma.procedure.delete({
      where: { id },
    });
  }
}
