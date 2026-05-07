-- CreateTable
CREATE TABLE "treatments" (
    "id" UUID NOT NULL,
    "appointment_id" UUID NOT NULL,
    "procedure_id" INTEGER NOT NULL,
    "tooth_number" INTEGER NOT NULL,
    "created_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "treatments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "treatments_appointment_id_idx" ON "treatments"("appointment_id");

-- CreateIndex
CREATE INDEX "treatments_procedure_id_idx" ON "treatments"("procedure_id");

-- AddForeignKey
ALTER TABLE "treatments" ADD CONSTRAINT "treatments_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "appointments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "treatments" ADD CONSTRAINT "treatments_procedure_id_fkey" FOREIGN KEY ("procedure_id") REFERENCES "procedures"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
