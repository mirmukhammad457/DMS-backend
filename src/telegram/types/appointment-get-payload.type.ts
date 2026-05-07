import { Prisma } from "@prisma/client";

export type AppointmentWithRelations = Prisma.AppointmentGetPayload<{
      include: {
    doctors: {
      select: { firstName: true; lastName: true };
    };
    clinics: {
      select: { name: true };
    };
  };
}>