import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { NotificationService } from '../services/notification.service';
import { DateTime } from 'luxon';
import { AppointmentStatus } from '@prisma/client';
import { TIMEZONE } from '../constants/timezone.constants';

@Injectable()
export class AppointmentReminderJob {
  private readonly logger = new Logger(AppointmentReminderJob.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationService: NotificationService,
  ) {}

  @Cron('0 10,15,20 * * *', { timeZone: TIMEZONE })
  async run1DayReminder(): Promise<void> {
    this.logger.log('Running 1-day appointment reminder job...');

    const now = DateTime.now().setZone(TIMEZONE);

    const tomorrowStart = now.plus({ days: 1 }).startOf('day').toJSDate();
    const tomorrowEnd = now.plus({ days: 1 }).endOf('day').toJSDate();

    const appointments = await this.prisma.appointment.findMany({
      where: {
        status: AppointmentStatus.CONFIRMED,
        appointmentDate: {
          gte: tomorrowStart,
          lte: tomorrowEnd,
        },
        NOT: {
          remindersSent: {
            has: 'reminder_1day',
          },
        },
      },
      include: {
        doctors: {
          select: { firstName: true, lastName: true },
        },
        clinics: {
          select: { name: true },
        },
      },
    });

    this.logger.log(`Found ${appointments.length} appointment(s) needing 1-day reminder.`);

    await Promise.all(
      appointments.map(async (appointment) => {
        try {
          await this.notificationService.sendAppointmentReminder(appointment, '1day');

          await this.prisma.appointment.update({
            where: { id: appointment.id },
            data: {
              remindersSent: {
                push: 'reminder_1day',
              },
            },
          });

          this.logger.log(`1-day reminder sent for appointment ${appointment.id}`);
        } catch (error) {
          this.logger.error(`Failed to send 1-day reminder for appointment ${appointment.id}`, error);
        }
      }),
    );
  }

  @Cron('*/5 * * * *', { timeZone: TIMEZONE })
  async run2HourReminder(): Promise<void> {
    this.logger.log('Running 2-hour appointment reminder job...');

    const now = DateTime.now().setZone(TIMEZONE).startOf('minute');
    const windowStart = now.plus({ hours: 2 }).minus({ minutes: 1 }).toJSDate();
    const windowEnd = now.plus({ hours: 2, minutes: 15 }).toJSDate();

    const todayStart = now.startOf('day').toJSDate();
    const tomorrowEnd = now.plus({ days: 1 }).endOf('day').toJSDate();

    const confirmedAppointments = await this.prisma.appointment.findMany({
      where: {
        status: AppointmentStatus.CONFIRMED,
        appointmentDate: {
          gte: todayStart,
          lte: tomorrowEnd,
        },
        NOT: {
          remindersSent: {
            has: 'reminder_2hours',
          },
        },
      },
      include: {
        doctors: {
          select: { firstName: true, lastName: true },
        },
        clinics: {
          select: { name: true },
        },
      },
    });

    const appointments = confirmedAppointments.filter((appointment) => {
      const apptDate = DateTime.fromJSDate(appointment.appointmentDate, {
        zone: TIMEZONE,
      });
      const [h, m] = (appointment.startTime as unknown as string).split(':').map(Number);
      const effectiveDateTime = apptDate.set({
        hour: h,
        minute: m,
        second: 0,
        millisecond: 0,
      });

      const effectiveJs = effectiveDateTime.toJSDate();
      return effectiveJs >= windowStart && effectiveJs <= windowEnd;
    });

    this.logger.log(`Found ${appointments.length} appointment(s) needing 2-hour reminder.`);

    await Promise.all(
      appointments.map(async (appointment) => {
        try {
          await this.notificationService.sendAppointmentReminder(appointment, '2hours');

          await this.prisma.appointment.update({
            where: { id: appointment.id },
            data: {
              remindersSent: {
                push: 'reminder_2hours',
              },
            },
          });

          this.logger.log(`2-hour reminder sent for appointment ${appointment.id}`);
        } catch (error) {
          this.logger.error(`Failed to send 2-hour reminder for appointment ${appointment.id}`, error);
        }
      }),
    );
  }
}
