import { Controller, Post, Get, Body, Param, ParseUUIDPipe, Patch, Delete, UseGuards } from '@nestjs/common';
import { TreatmentsService } from './treatments.service';
import { CreateTreatmentDto } from './dto/create-treatment.dto';
import { UpdateTreatmentDto } from './dto/update-treatment.dto';
import { BaseSuccessResponse } from '#/shared/types/response.type';
import { Role, Treatment } from '@prisma/client';
import { JwtAuthGuard } from '#/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../users/guards/roles.guard';
import { Roles } from '../users/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.DOCTOR, Role.SUPERADMIN)
@Controller('treatments')
export class TreatmentsController {
  constructor(private readonly service: TreatmentsService) {}

  @Post()
  async create(@Body() dto: CreateTreatmentDto): Promise<BaseSuccessResponse<Treatment>> {
    const treatment = await this.service.create(dto);

    return {
      data: treatment,
      message: 'Treatment created successfully',
    };
  }

  @Get('appointment/:id')
  async findByAppointment(@Param('id', ParseUUIDPipe) id: string): Promise<BaseSuccessResponse<Treatment[]>> {
    const treatments = await this.service.findByAppointment(id);

    return {
      data: treatments,
      message: 'Treatment retrieved successfully',
    };
  }

  @Get('history/:appointmentId')
  async getPatientHistory(
    @Param('appointmentId', ParseUUIDPipe) appointmentId: string,
  ): Promise<BaseSuccessResponse<Treatment[]>> {
    const treatments = await this.service.getPatientHistory(appointmentId);

    return {
      data: treatments,
      message: 'Patient treatment history retrieved successfully',
    };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTreatmentDto,
  ): Promise<BaseSuccessResponse<Treatment>> {
    const treatment = await this.service.update(id, dto);
    return {
      data: treatment,
      message: 'Treatment updated successfully',
    };
  }

  @Delete(':id')
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<BaseSuccessResponse<Treatment>> {
    const treatment = await this.service.remove(id);
    return {
      data: treatment,
      message: 'Treatment deleted successfully',
    };
  }
}
