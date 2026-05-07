-- CreateTable
CREATE TABLE "doctor_weekly_availability" (
    "id" UUID NOT NULL,
    "doctor_id" UUID NOT NULL,
    "clinic_id" UUID NOT NULL,
    "weekly_availability" JSONB NOT NULL,
    "created_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_date" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "doctor_weekly_availability_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "doctor_weekly_availability_doctor_id_clinic_id_key" ON "doctor_weekly_availability"("doctor_id", "clinic_id");

-- AddForeignKey
ALTER TABLE "doctor_weekly_availability" ADD CONSTRAINT "doctor_weekly_availability_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "doctor_weekly_availability" ADD CONSTRAINT "doctor_weekly_availability_clinic_id_fkey" FOREIGN KEY ("clinic_id") REFERENCES "clinics"("id") ON DELETE CASCADE ON UPDATE CASCADE;
