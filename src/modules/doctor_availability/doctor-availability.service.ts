import { Injectable, ForbiddenException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import { UpdateAvailabilityDto } from './dto/update-availability.dto';
import { Role } from '@prisma/client';

@Injectable()
export class DoctorAvailabilityService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAvailabilityDto, user: { id: string; role: Role }) {
    const targetDoctorId = user.role === Role.SUPERADMIN ? dto.doctorId : user.id;

    if (user.role === Role.SUPERADMIN && !dto.doctorId) {
      throw new BadRequestException('doctorId is required for superadmin');
    }

    if (!targetDoctorId) {
      throw new BadRequestException('Doctor ID could not be determined');
    }

    const relation = await this.prisma.clinicUser.findUnique({
      where: {
        clinicId_userId: {
          clinicId: dto.clinicId,
          userId: targetDoctorId,
        },
      },
    });

    if (!relation) {
      throw new ForbiddenException('Doctor is not assigned to this clinic');
    }

    const existing = await this.prisma.doctorWeeklyAvailability.findUnique({
      where: {
        doctorId_clinicId: {
          doctorId: targetDoctorId,
          clinicId: dto.clinicId,
        },
      },
    });

    if (existing) {
      throw new ForbiddenException('Availability already exists for this clinic');
    }

    this.validateSlots(dto.weeklyAvailability);

    return this.prisma.doctorWeeklyAvailability.create({
      data: {
        doctorId: targetDoctorId,
        clinicId: dto.clinicId,
        weeklyAvailability: JSON.parse(JSON.stringify(dto.weeklyAvailability)),
      },
    });
  }

  async update(id: string, dto: UpdateAvailabilityDto, user: { id: string; role: Role }) {
    const availability = await this.prisma.doctorWeeklyAvailability.findUnique({
      where: { id },
    });

    if (!availability) {
      throw new NotFoundException('Availability not found');
    }

    if (availability.doctorId !== user.id && user.role !== Role.SUPERADMIN) {
      throw new ForbiddenException('You can update only your own availability');
    }

    if (!dto.weeklyAvailability) {
      throw new BadRequestException('Weekly availability is required');
    }

    this.validateSlots(dto.weeklyAvailability);

    return this.prisma.doctorWeeklyAvailability.update({
      where: { id },
      data: {
        weeklyAvailability: JSON.parse(JSON.stringify(dto.weeklyAvailability)),
      },
    });
  }

  getByDoctorAndClinic(clinicId: string, doctorId: string) {
    return this.prisma.doctorWeeklyAvailability.findUnique({
      where: {
        doctorId_clinicId: {
          doctorId,
          clinicId,
        },
      },
      include: {
        doctor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        clinic: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
      },
    });
  }

  private validateSlots(availability: Record<string, { slots: { start: string; end: string }[] } | undefined>) {
    const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

    for (const [day, dayAvailability] of Object.entries(availability)) {
      this.validateDay(day, validDays);

      const slots = dayAvailability?.slots;

      if (!Array.isArray(slots)) {
        throw new BadRequestException(`Slots must be an array for ${day}`);
      }

      if (!slots.length) continue;

      this.validateSlotFormat(slots, day);
      this.validateSlotOverlap(slots, day);
    }
  }

  private validateDay(day: string, validDays: string[]) {
    if (!validDays.includes(day.toLowerCase())) {
      throw new BadRequestException(`Invalid day: ${day}`);
    }
  }

  private validateSlotFormat(slots: { start: string; end: string }[], day: string) {
    for (const slot of slots) {
      if (!slot.start || !slot.end) {
        throw new BadRequestException(`Invalid slot format on ${day}`);
      }

      if (!/^\d{2}:\d{2}$/.test(slot.start) || !/^\d{2}:\d{2}$/.test(slot.end)) {
        throw new BadRequestException(`Time must be HH:mm on ${day}`);
      }

      if (slot.start >= slot.end) {
        throw new BadRequestException(`Start must be before end on ${day}`);
      }
    }
  }

  private validateSlotOverlap(slots: { start: string; end: string }[], day: string) {
    for (let i = 0; i < slots.length; i++) {
      for (let j = i + 1; j < slots.length; j++) {
        const a = slots[i];
        const b = slots[j];

        if (!a || !b) continue;

        if (a.start < b.end && b.start < a.end) {
          throw new ForbiddenException(`Overlapping slots on ${day}`);
        }
      }
    }
  }
}
