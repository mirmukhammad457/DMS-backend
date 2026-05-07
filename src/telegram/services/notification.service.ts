import { PrismaService } from '#/infra/prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import { TelegramService } from './telegram.service';
import { AppointmentWithRelations } from '../types/appointment-get-payload.type';
import { appointmentBookedMessage } from '../constants/appointment-booked-message';
import { formatAppointmentConfirmedMessage } from '../constants/appointment-confirmed-message';
import { AppointmentConfirmationPayload } from '../types/appointment-confirmation-payload';
import { AppointmentCancelledMessage } from '../constants/appointment-cancelled-message';
import {
  formatAppointmentReminderMessage,
  AppointmentReminderPayload,
  ReminderType,
} from '../constants/appointment-reminder-message';

@Injectable()
export class NotificationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly telegramService: TelegramService,
  ) {}

  async sendAppointmentNotification(appointment: AppointmentWithRelations) {
    const telegramUser = await this.prisma.telegramBot.findUnique({
      where: { phoneNumber: appointment.patientPhoneNumber },
      select: { chatId: true },
    });

    if (!telegramUser?.chatId) return;

    await this.telegramService.sendMessage(Number(telegramUser.chatId), appointmentBookedMessage(appointment));
  }

  async sendAppointmentConfirmedNotification(appointment: AppointmentConfirmationPayload) {
    const telegramUser = await this.prisma.telegramBot.findUnique({
      where: {
        phoneNumber: appointment.patientPhoneNumber,
      },
      select: { chatId: true },
    });

    if (!telegramUser?.chatId) return;

    await this.telegramService.sendMessage(Number(telegramUser.chatId), formatAppointmentConfirmedMessage(appointment));
  }
  async sendAppointmentCancelledNotification(appointment: AppointmentConfirmationPayload) {
    const telegramUser = await this.prisma.telegramBot.findUnique({
      where: {
        phoneNumber: appointment.patientPhoneNumber,
      },
      select: { chatId: true },
    });

    if (!telegramUser?.chatId) return;

    await this.telegramService.sendMessage(Number(telegramUser.chatId), AppointmentCancelledMessage(appointment));
  }

  async sendAppointmentReminder(appointment: AppointmentReminderPayload, type: ReminderType) {
    const telegramUser = await this.prisma.telegramBot.findUnique({
      where: { phoneNumber: appointment.patientPhoneNumber },
      select: { chatId: true },
    });

    if (!telegramUser?.chatId) return;

    await this.telegramService.sendMessage(
      Number(telegramUser.chatId),
      formatAppointmentReminderMessage(appointment, type),
    );
  }
}
