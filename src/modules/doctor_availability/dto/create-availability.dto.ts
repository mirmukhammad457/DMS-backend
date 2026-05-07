
import { IsUUID, IsObject, IsOptional } from 'class-validator';


export class CreateAvailabilityDto {
  @IsUUID()
  clinicId: string;

  @IsUUID()
  @IsOptional()
  doctorId?: string; // required for SUPERADMIN

  @IsObject()
  weeklyAvailability: Record<
    string,
    { slots: { start: string; end: string }[] }
  >;
}
