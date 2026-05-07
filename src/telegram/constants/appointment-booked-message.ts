import { formatAppointmentDateTime } from '../utils/date.formater';
import { type AppointmentWithRelations } from '../types/appointment-get-payload.type';

export const appointmentBookedMessage = (data: AppointmentWithRelations) => {
  const { date, start, end } = formatAppointmentDateTime(data.startTime, data.endTime, data.appointmentDate);
  return `
✅ Appointment booked

👨‍⚕️ Doctor: Dr. ${data.doctors.firstName} ${data.doctors.lastName}
🏥 Clinic: ${data.clinics.name}
📆 Date: ${date}
⏰ Time: ${start} - ${end}
`;
};
