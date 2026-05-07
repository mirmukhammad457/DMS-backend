import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { CreateTreatmentDto } from './dto/create-treatment.dto';
import { UpdateTreatmentDto } from './dto/update-treatment.dto';

@Injectable()
export class TreatmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateTreatmentDto) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id: dto.appointmentId },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    return this.prisma.treatment.create({
      data: {
        appointmentId: dto.appointmentId,
        procedureId: dto.procedureId,
        toothNumber: dto.toothNumber,
      },
      include: {
        procedure: true,
      },
    });
  }

  findByAppointment(appointmentId: string) {
    return this.prisma.treatment.findMany({
      where: { appointmentId },
      include: {
        procedure: true,
      },
      orderBy: {
        createdDate: 'desc',
      },
    });
  }

  async getPatientHistory(appointmentId: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id: appointmentId },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    return this.prisma.treatment.findMany({
      where: {
        appointment: {
          patientPhoneNumber: appointment.patientPhoneNumber,
        },
      },
      include: {
        procedure: true,
      },
      orderBy: {
        createdDate: 'desc',
      },
    });
  }

  async update(id: string, dto: UpdateTreatmentDto) {
    const treatment = await this.prisma.treatment.findUnique({
      where: { id },
    });

    if (!treatment) {
      throw new NotFoundException('Treatment not found');
    }

    return this.prisma.treatment.update({
      where: { id },
      data: dto,
      include: {
        procedure: true,
      },
    });
  }

  async remove(id: string) {
    const treatment = await this.prisma.treatment.findUnique({
      where: { id },
    });

    if (!treatment) {
      throw new NotFoundException('Treatment not found');
    }

    return this.prisma.treatment.delete({
      where: { id },
    });
  }
}
