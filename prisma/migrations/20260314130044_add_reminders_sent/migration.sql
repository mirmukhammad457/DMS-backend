-- AlterTable
ALTER TABLE "appointments" ADD COLUMN     "reminders_sent" TEXT[] DEFAULT ARRAY[]::TEXT[];
