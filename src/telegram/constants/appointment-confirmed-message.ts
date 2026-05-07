import { formatAppointmentDateTime } from '../utils/date.formater';
import { type AppointmentConfirmationPayload } from '../types/appointment-confirmation-payload';

export const formatAppointmentConfirmedMessage = (data: AppointmentConfirmationPayload) => {
  const { date, start, end } = formatAppointmentDateTime(data.startTime, data.endTime, data.appointmentDate);

  return (
    `✅ Appointment Confirmed!\n\n` +
    `👨‍⚕️ Doctor: Dr. ${data.doctors.firstName} ${data.doctors.lastName}\n` +
    `🏥 Clinic: ${data.clinics.name}\n` +
    `📅 Date: ${date}\n` +
    `⏰ Time: ${start} – ${end}\n` +
    `${data.note ? `📝 Note: ${data.note}` : ''}\n\n` +
    `We look forward to seeing you!`
  );
};
