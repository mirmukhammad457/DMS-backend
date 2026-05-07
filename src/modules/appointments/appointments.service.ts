import { ForbiddenException, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { Appointment, AppointmentStatus, Role, DoctorWeeklyAvailability } from '@prisma/client';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { UpdateAppointmentStatusDto } from './dto/confirm-appointment.dto';
import { validAppointmentStatusTransitions } from '#/shared/constant';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { DateTime } from 'luxon';
import { NotificationService } from '../../telegram/services/notification.service';

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private notificationService: NotificationService,
  ) {}

  async create(dto: CreateAppointmentDto) {
    const appointmentDate = DateTime.fromJSDate(dto.appointmentDate);

    if (!appointmentDate.isValid) {
      throw new BadRequestException('Invalid appointment date');
    }

    const weekday = appointmentDate.weekday;

    const doctor = await this.prisma.doctorWeeklyAvailability.findFirst({
      where: { doctorId: dto.doctorId },
    });

    if (!doctor) throw new NotFoundException('Doctor not found');

    const slots = this.getTimeSlotsForDay(doctor, weekday);

    const { startTime, endTime } = this.parseAppointmentTimes(dto.startTime, dto.endTime);

    const slotAvailable = slots.some(
      (s: { start: string; end: string }) => s.start <= dto.startTime && s.end >= dto.endTime,
    );

    if (!slotAvailable) throw new BadRequestException('Doctor not available at this time');

    const existing = await this.prisma.appointment.findFirst({
      where: {
        doctorId: dto.doctorId,
        appointmentDate: appointmentDate.toJSDate(),
        AND: [{ startTime: { lt: endTime } }, { endTime: { gt: startTime } }],
      },
    });

    if (existing) throw new BadRequestException('Time slot already booked');

    const appointment = await this.prisma.appointment.create({
      data: {
        clinicId: dto.clinicId,
        doctorId: dto.doctorId,
        patientFirstName: dto.patientFirstName,
        patientLastName: dto.patientLastName,
        patientPhoneNumber: dto.patientPhoneNumber,
        appointmentDate: appointmentDate.toJSDate(),
        startTime: startTime,
        endTime: endTime,
        status: AppointmentStatus.PENDING,
      },
      include: {
        doctors: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        clinics: {
          select: { name: true },
        },
      },
    });
    await this.notificationService.sendAppointmentNotification(appointment);

    return appointment;
  }

  findOne(id: string) {
    return this.prisma.appointment.findUnique({
      where: { id },
    });
  }

  async getByDoctorId(
    doctorId: string,
    options: { status?: AppointmentStatus; page?: number; limit?: number },
  ): Promise<{ data: Appointment[]; total: number }> {
    const { status, page = 1, limit = 20 } = options;
    const skip = (page - 1) * limit;

    const where = {
      doctorId,
      ...(status ? { status } : {}),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.appointment.findMany({
        where,
        orderBy: { appointmentDate: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.appointment.count({ where }),
    ]);

    return { data, total };
  }

  async updateStatus(
    appointmentId: string,
    dto: UpdateAppointmentStatusDto,
    user: { id: string; role: Role; email: string },
  ): Promise<Appointment> {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id: appointmentId },
    });

    if (!appointment) throw new NotFoundException('Appointment not found');

    if (user.role === Role.DOCTOR && appointment.doctorId !== user.id) {
      throw new ForbiddenException('You can update only your own appointments');
    }

    const allowedTransitions = validAppointmentStatusTransitions[appointment.status];

    if (!allowedTransitions.includes(dto.status)) {
      throw new BadRequestException(`Cannot transition appointment from ${appointment.status} to ${dto.status}`);
    }

    const updatedAppointment = await this.prisma.appointment.update({
      where: { id: appointmentId },
      data: {
        status: dto.status,
        note: dto.note,
      },
      include: {
        doctors: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        clinics: {
          select: { name: true },
        },
      },
    });

    if (dto.status === 'CONFIRMED') {
      await this.notificationService.sendAppointmentConfirmedNotification(updatedAppointment);
    }

    if (dto.status === 'REJECTED') {
      await this.notificationService.sendAppointmentCancelledNotification(updatedAppointment);
    }

    return updatedAppointment;
  }

  private parseTime(time: string): [number, number] {
    const parts = time.split(':').map(Number);
    if (parts.length !== 2 || parts.some(isNaN)) {
      throw new BadRequestException('Invalid time format. Use HH:mm');
    }
    return parts as [number, number];
  }

  private getTimeSlotsForDay(doctor: DoctorWeeklyAvailability, weekday: number) {
    if (!doctor.weeklyAvailability) throw new BadRequestException('Doctor weekly availability not found');
    const weeklyAvailability = doctor.weeklyAvailability as Record<string, { slots: { start: string; end: string }[] }>;
    const daysMap = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
    const dayName = daysMap[weekday % 7];
    if (!dayName) {
      throw new BadRequestException('Invalid weekday');
    }
    const dayData = weeklyAvailability[dayName];
    if (!dayData || !dayData.slots.length) {
      throw new BadRequestException('Doctor not available on this day');
    }
    return dayData.slots;
  }

  private parseAppointmentTimes(start: string, end: string) {
    const [startHour, startMinute] = this.parseTime(start);
    const [endHour, endMinute] = this.parseTime(end);

    if (startHour * 60 + startMinute >= endHour * 60 + endMinute) {
      throw new BadRequestException('End time must be after start time');
    }

    return { startTime: start, endTime: end };
  }

  getBookedByDoctor(doctorId: string): Promise<Appointment[]> {
    const today = DateTime.now().startOf('day').toJSDate();
    return this.prisma.appointment.findMany({
      where: {
        doctorId,
        appointmentDate: {
          gte: today,
        },
        status: {
          in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED],
        },
      },
      orderBy: {
        appointmentDate: 'asc',
      },
    });
  }
}
