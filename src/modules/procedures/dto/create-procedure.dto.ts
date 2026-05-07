import { IsString, MinLength } from 'class-validator';

export class CreateProcedureDto {
  @IsString()
  @MinLength(2)
  name: string;
}
