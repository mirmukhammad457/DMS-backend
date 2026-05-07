/*
  Warnings:

  - The primary key for the `patients` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - Changed the type of `id` on the `patients` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "patients" DROP CONSTRAINT "patients_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
ALTER COLUMN "first_name" DROP NOT NULL,
ALTER COLUMN "last_name" DROP NOT NULL,
ADD CONSTRAINT "patients_pkey" PRIMARY KEY ("id");
