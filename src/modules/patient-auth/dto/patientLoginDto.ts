import { IsNotEmpty, IsString, Validate } from 'class-validator';
import { IsPhoneNumberValid } from '#/modules/appointments/validators/is-phone-number.validator';

export class PatientLoginDto {
  @IsString()
  @IsNotEmpty()
  @Validate(IsPhoneNumberValid)
  phoneNumber: string;

  @IsString()
  @IsNotEmpty()
  otp: string;
}
