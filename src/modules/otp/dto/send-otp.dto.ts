import { IsNotEmpty, Validate } from 'class-validator';
import { IsPhoneNumberValid } from '#/modules/appointments/validators/is-phone-number.validator';

export class SendOtpDto {
  @IsNotEmpty()
  @Validate(IsPhoneNumberValid)
  phoneNumber: string;
}
