import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ClinicsService } from './clinics.service';
import { CreateClinicDto } from './dto/create-clinic.dto';
import { UpdateClinicDto } from './dto/update-clinic.dto';
import { GetClinicsQueryDto } from './dto/get-clinics-query.dto';

import { JwtAuthGuard } from '#/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../users/guards/roles.guard';
import { Roles } from '../users/decorators/roles.decorator';

import { BaseSuccessResponse } from '#/shared/types/response.type';
import { Clinic } from '@prisma/client';

import {
  ApiClinicsController,
  ApiCreateClinic,
  ApiDeleteClinic,
  ApiGetClinic,
  ApiGetClinics,
  ApiUpdateClinic,
} from './decorators/clinics-api-docs.decorator';

@ApiClinicsController()
@Controller('clinics')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPERADMIN')
export class ClinicsController {
  constructor(private readonly clinicsService: ClinicsService) { }

  @ApiCreateClinic()
  @Post()
  async create(@Body() dto: CreateClinicDto): Promise<BaseSuccessResponse<Clinic>> {
    const clinic = await this.clinicsService.create(dto);
    return { data: clinic, message: 'Clinic created successfully' };
  }

  @ApiGetClinics()
  @Get()
  async findAll(@Query() query: GetClinicsQueryDto): Promise<BaseSuccessResponse<Clinic[]>> {
    const result = await this.clinicsService.findAll(query);
    return {
      data: result.clinics,
      metadata: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
      message: 'Clinics retrieved successfully',
    };
  }

  @ApiGetClinic()
  @Get(':id')
  async findOne(@Param('id', new ParseUUIDPipe()) id: string): Promise<BaseSuccessResponse<Clinic>> {
    const clinic = await this.clinicsService.findOne(id);
    return { data: clinic, message: 'Clinic retrieved successfully' };
  }

  @ApiUpdateClinic()
  @Patch(':id')
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateClinicDto,
  ): Promise<BaseSuccessResponse<Clinic>> {
    const clinic = await this.clinicsService.update(id, dto);
    return { data: clinic, message: 'Clinic updated successfully' };
  }

  @ApiDeleteClinic()
  @Delete(':id')
  async remove(@Param('id', new ParseUUIDPipe()) id: string): Promise<BaseSuccessResponse<Clinic>> {
    const clinic = await this.clinicsService.remove(id);
    return { data: clinic, message: 'Clinic deleted successfully' };
  }
}
