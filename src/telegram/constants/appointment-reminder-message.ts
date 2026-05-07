import { DateTime } from 'luxon';
import { TIMEZONE } from './timezone.constants';
import { type Prisma } from '@prisma/client';

export type AppointmentReminderPayload = Prisma.AppointmentGetPayload<{
  include: {
    doctors: {
      select: { firstName: true; lastName: true };
    };
    clinics: {
      select: { name: true };
    };
  };
}>;

export type ReminderType = '1day' | '2hours';

export function formatAppointmentReminderMessage(appointment: AppointmentReminderPayload, type: ReminderType): string {
  const date = DateTime.fromJSDate(appointment.appointmentDate, {
    zone: TIMEZONE,
  }).toLocaleString(DateTime.DATE_FULL);

  const startTime = appointment.startTime;
  const endTime = appointment.endTime;

  const doctorName = `Dr. ${appointment.doctors.firstName} ${appointment.doctors.lastName}`;
  const clinicName = appointment.clinics.name;
  const noteLine = appointment.note ? `\n📝 Note: ${appointment.note}` : '';

  if (type === '1day') {
    return (
      `⏰ Appointment Reminder – Tomorrow!\n\n` +
      `Your appointment is scheduled for tomorrow.\n\n` +
      `👨‍⚕️ Doctor: ${doctorName}\n` +
      `🏥 Clinic: ${clinicName}\n` +
      `📅 Date: ${date}\n` +
      `🕐 Time: ${startTime} – ${endTime}` +
      `${noteLine}\n\n` +
      `Please make sure to arrive on time. See you tomorrow! 😊`
    );
  }

  return (
    `⏰ Appointment Reminder – In 2 Hours!\n\n` +
    `Your appointment is coming up very soon.\n\n` +
    `👨‍⚕️ Doctor: ${doctorName}\n` +
    `🏥 Clinic: ${clinicName}\n` +
    `📅 Date: ${date}\n` +
    `🕐 Time: ${startTime} – ${endTime}` +
    `${noteLine}\n\n` +
    `Please get ready and head to the clinic. See you soon! 🚀`
  );
}
