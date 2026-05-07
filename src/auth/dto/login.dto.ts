import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    example: 'admin@dms.com',
    description: 'superadmin email',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    example: 'Test@1234',
    description: 'superadmin password',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}
