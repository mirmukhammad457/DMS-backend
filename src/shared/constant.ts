import { AppointmentStatus } from '@prisma/client';

export const REGEX = {
  PASSWORD_UPPERCASE: /[A-Z]/,
  PASSWORD_LOWERCASE: /[a-z]/,
  PASSWORD_NUMBER: /[0-9]/,
  PASSWORD_SPECIAL: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/,
};

export const validAppointmentStatusTransitions: Record<AppointmentStatus, AppointmentStatus[]> = {
  [AppointmentStatus.PENDING]: [AppointmentStatus.CONFIRMED, AppointmentStatus.REJECTED],
  [AppointmentStatus.CONFIRMED]: [AppointmentStatus.DONE],
  [AppointmentStatus.REJECTED]: [],
  [AppointmentStatus.DONE]: [],
};
