import { ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';
import { parsePhoneNumber } from 'libphonenumber-js/max';

@ValidatorConstraint({ async: false })
export class IsPhoneNumberValid implements ValidatorConstraintInterface {
  validate(value: string) {
    try {
      const phoneNumber = parsePhoneNumber(value);
      return phoneNumber.isValid();
    } catch {
      return false;
    }
  }

  defaultMessage(): string {
    return 'Invalid phone number format';
  }
}
