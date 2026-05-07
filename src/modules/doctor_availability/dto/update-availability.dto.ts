import { IsObject, IsOptional } from 'class-validator';

export class UpdateAvailabilityDto {
  @IsOptional()
  @IsObject()
  weeklyAvailability?: Record<
    string,
    { slots: { start: string; end: string }[] }
  >;
}
