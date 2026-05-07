import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class UpdateTreatmentDto {
  @IsOptional()
  @IsInt()
  procedureId?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(32)
  toothNumber?: number;
}
