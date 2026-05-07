import { IsUUID, IsInt, Min, Max } from 'class-validator';

export class CreateTreatmentDto {
  @IsUUID()
  appointmentId: string;

  @IsInt()
  procedureId: number;

  @IsInt()
  @Min(1)
  @Max(32)
  toothNumber: number;
}
