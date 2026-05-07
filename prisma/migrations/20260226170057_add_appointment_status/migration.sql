-- CreateEnum
CREATE TYPE "AppointmentStatus" AS ENUM ('PENDING', 'CONFIRMED', 'REJECTED', 'DONE');

-- AlterTable
ALTER TABLE "appointments" ADD COLUMN     "note" TEXT,
ADD COLUMN     "status" "AppointmentStatus" NOT NULL DEFAULT 'PENDING';
