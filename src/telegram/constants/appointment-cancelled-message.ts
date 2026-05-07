import { formatAppointmentDateTime } from '../utils/date.formater';
import { type AppointmentConfirmationPayload } from '../types/appointment-confirmation-payload';

export const AppointmentCancelledMessage = (data: AppointmentConfirmationPayload) => {
  const { date, start, end } = formatAppointmentDateTime(data.startTime, data.endTime, data.appointmentDate);

  return (
    `❌ Appointment Cancelled\n\n` +
    `Unfortunately, your appointment with Dr. ${data.doctors.firstName} ${data.doctors.lastName} on ${date} at ${start} - ${end} has been cancelled.\n` +
    `${data.note ? `📝 Reason: ${data.note}` : ''}\n\n` +
    `We encourage you to book a new appointment at a convenient time.`
  );
};
