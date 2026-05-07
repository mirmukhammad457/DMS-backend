import { type Prisma } from '@prisma/client';

export type AppointmentConfirmationPayload = Prisma.AppointmentGetPayload<{
  select: {
    appointmentDate: true;
    startTime: true;
    endTime: true;
    patientPhoneNumber: true;
    status: true;
    note?: true;

    doctors: {
      select: {
        firstName: true;
        lastName: true;
      };
    };
    clinics: {
      select: {
        name: true;
      };
    };
  };
}>;
