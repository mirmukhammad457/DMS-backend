import { PartialType } from '@nestjs/swagger';
import { CreateClinicDto } from './create-clinic.dto';

export class UpdateClinicSwaggerDto extends PartialType(CreateClinicDto) {}
