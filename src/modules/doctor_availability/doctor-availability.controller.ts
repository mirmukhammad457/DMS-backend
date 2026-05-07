import { Body, Controller, Post, Put, Param, Get, Query, ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { DoctorAvailabilityService } from './doctor-availability.service';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import { UpdateAvailabilityDto } from './dto/update-availability.dto';
import { DoctorWeeklyAvailability, Role } from '@prisma/client';
import { CurrentUser } from '#/shared/decorators/current-user.decorator';
import { BaseSuccessResponse } from '#/shared/types/response.type';
import { Roles } from '../users/decorators/roles.decorator';
import { JwtAuthGuard } from '#/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../users/guards/roles.guard';

@Controller('doctor-availability')
export class DoctorAvailabilityController {
  constructor(private readonly service: DoctorAvailabilityService) {}

  @Get()
  async getByDoctorAndClinic(
    @Query('clinicId', new ParseUUIDPipe()) clinicId: string,
    @Query('doctorId', new ParseUUIDPipe()) doctorId: string,
  ): Promise<BaseSuccessResponse<DoctorWeeklyAvailability | null>> {
    const availability = await this.service.getByDoctorAndClinic(clinicId, doctorId);

    return {
      data: availability,
      message: 'Doctor weekly availability fetched successfully',
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DOCTOR)
  @Post()
  async create(
    @Body() dto: CreateAvailabilityDto,
    @CurrentUser() user: { id: string; role: Role },
  ): Promise<BaseSuccessResponse<DoctorWeeklyAvailability>> {
    const availability = await this.service.create(dto, user);
    return {
      data: availability,
      message: 'Doctor weekly availability created successfully',
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DOCTOR)
  @Put(':id')
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateAvailabilityDto,
    @CurrentUser() user: { id: string; role: Role },
  ): Promise<BaseSuccessResponse<DoctorWeeklyAvailability>> {
    const availability = await this.service.update(id, dto, user);
    return {
      data: availability,
      message: 'Doctor weekly availability updated successfully',
    };
  }
}
