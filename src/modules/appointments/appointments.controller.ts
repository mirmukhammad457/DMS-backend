import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Patch,
  UseGuards,
  Post,
  Get,
  NotFoundException,
  Query,
} from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { JwtAuthGuard } from '#/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../users/guards/roles.guard';
import { Roles } from '../users/decorators/roles.decorator';
import { BaseSuccessResponse } from '#/shared/types/response.type';
import { Appointment, AppointmentStatus, Role } from '@prisma/client';
import { UpdateAppointmentStatusDto } from './dto/confirm-appointment.dto';
import { CurrentUser } from '#/shared/decorators/current-user.decorator';
import { CreateAppointmentDto } from './dto/create-appointment.dto';

@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  async create(@Body() dto: CreateAppointmentDto): Promise<BaseSuccessResponse<Appointment>> {
    const appointment = await this.appointmentsService.create(dto);

    return {
      data: appointment,
      message: 'Appointment created successfully',
    };
  }

  @Get(':id')
  async getById(@Param('id', new ParseUUIDPipe()) id: string): Promise<BaseSuccessResponse<Appointment>> {
    const appointment = await this.appointmentsService.findOne(id);

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    return {
      data: appointment,
      message: 'Appointment fetched successfully',
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DOCTOR)
  @Get()
  async getMyAppointments(
    @CurrentUser() user: { id: string; role: Role; email: string },
    @Query('status') status?: AppointmentStatus,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ): Promise<BaseSuccessResponse<Appointment[]>> {
    const { data, total } = await this.appointmentsService.getByDoctorId(user.id, {
      status,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
    });

    return {
      data,
      message: 'Appointments fetched successfully',
      metadata: {
        pagination: {
          total,
          page: page ? parseInt(page, 10) : 1,
          limit: limit ? parseInt(limit, 10) : 20,
          totalPages: Math.ceil(total / (limit ? parseInt(limit, 10) : 20)),
        },
      },
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DOCTOR)
  @Patch(':appointmentId/status')
  async updateStatus(
    @Param('appointmentId', new ParseUUIDPipe()) appointmentId: string,
    @Body() dto: UpdateAppointmentStatusDto,
    @CurrentUser() user: { id: string; role: Role; email: string },
  ): Promise<BaseSuccessResponse<Appointment>> {
    const updated = await this.appointmentsService.updateStatus(appointmentId, dto, user);

    return {
      data: updated,
      message: `Appointment ${dto.status.toLowerCase()} successfully`,
    };
  }

  @Get('doctor/:doctorId/booked')
  async getBookedByDoctor(
    @Param('doctorId', ParseUUIDPipe) doctorId: string,
  ): Promise<BaseSuccessResponse<Appointment[]>> {
    const appointments = await this.appointmentsService.getBookedByDoctor(doctorId);

    return {
      data: appointments,
      message: 'Doctor booked appointments retrieved successfully',
    };
  }
}
