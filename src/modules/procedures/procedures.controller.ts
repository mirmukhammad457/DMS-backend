import { Controller, Post, Get, Put, Delete, Param, Body, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ProceduresService } from './procedures.service';
import { CreateProcedureDto } from './dto/create-procedure.dto';
import { UpdateProcedureDto } from './dto/update-procedure.dto';
import { JwtAuthGuard } from '#/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../users/guards/roles.guard';
import { Roles } from '../users/decorators/roles.decorator';
import { Procedure, Role } from '@prisma/client';
import { BaseSuccessResponse } from '#/shared/types/response.type';

@Controller('procedures')
export class ProceduresController {
  constructor(private readonly service: ProceduresService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPERADMIN)
  @Post()
  async create(@Body() dto: CreateProcedureDto): Promise<BaseSuccessResponse<Procedure>> {
    const procedure = await this.service.create(dto);

    return {
      data: procedure,
      message: 'Procedure created successfully',
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DOCTOR, Role.SUPERADMIN)
  @Get()
  async findAll(): Promise<BaseSuccessResponse<Procedure[]>> {
    const procedures = await this.service.findAll();

    return {
      data: procedures,
      message: 'Procedures retrieved successfully',
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DOCTOR, Role.SUPERADMIN)
  @Get(':id')
  async findById(@Param('id', ParseIntPipe) id: number): Promise<BaseSuccessResponse<Procedure>> {
    const procedure = await this.service.findById(id);

    return {
      data: procedure,
      message: 'Procedure retrieved successfully',
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPERADMIN)
  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProcedureDto,
  ): Promise<BaseSuccessResponse<Procedure>> {
    const procedure = await this.service.update(id, dto);

    return {
      data: procedure,
      message: 'Procedure updated successfully',
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPERADMIN)
  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number): Promise<BaseSuccessResponse<null>> {
    await this.service.delete(id);

    return {
      data: null,
      message: 'Procedure deleted successfully',
    };
  }
}
