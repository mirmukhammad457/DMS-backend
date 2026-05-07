import { DateTime } from 'luxon';
import { TIMEZONE } from '../constants/timezone.constants';

export function formatAppointmentDateTime(start: string, end: string, appointmentDate?: Date) {
  const dateSource = appointmentDate
    ? DateTime.fromJSDate(appointmentDate, { zone: TIMEZONE })
    : DateTime.now().setZone(TIMEZONE);

  return {
    date: dateSource.toLocaleString(DateTime.DATE_FULL),
    start: start,
    end: end,
  };
}
