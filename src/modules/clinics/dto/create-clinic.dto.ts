import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsPhoneNumber, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateClinicDto {
  @ApiProperty({ example: 'central clinic', maxLength: 120 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @ApiProperty({ example: 41.311081, minimum: -90, maximum: 90 })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number;

  @ApiProperty({ example: 41.311081, minimum: -90, maximum: 90 })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number;

  @ApiProperty({ example: '+998901234567', maxLength: 30 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  @IsPhoneNumber()
  phone: string;
}
