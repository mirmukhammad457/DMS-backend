import { Type } from 'class-transformer';
import { IsString, Validate, IsDate, IsNotEmpty, Matches, MinLength, MaxLength } from 'class-validator';
import { IsPhoneNumberValid } from '../validators/is-phone-number.validator';

export class CreateAppointmentDto {
  @IsString()
  clinicId: string;

  @IsString()
  doctorId: string;

  @IsString()
  @Validate(IsPhoneNumberValid)
  patientPhoneNumber: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(50)
  patientFirstName: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(50)
  patientLastName: string;

  @Type(() => Date)
  @IsDate()
  appointmentDate: Date;

  @IsString()
  @IsNotEmpty()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'endTime must be in HH:mm format (17:45)',
  })
  startTime: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'endTime must be in HH:mm format (17:45)',
  })
  endTime: string;
}
