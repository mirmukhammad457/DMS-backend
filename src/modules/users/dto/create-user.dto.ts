import { REGEX } from '#/shared/constant';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, Matches, MaxLength, MinLength } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'Anna', maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  firstName: string;

  @ApiProperty({ example: 'Nielsen', maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  lastName: string;

  @ApiProperty({ example: 'doctor@mail.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiPropertyOptional({ example: '+998901234567', nullable: true })
  @IsString()
  @IsOptional()
  phone?: string | null;

  @ApiProperty({
    example: 'test@1234',
    minLength: 8,
    maxLength: 50,
  })
  @IsString()
  @MinLength(8)
  @MaxLength(50)
  @IsNotEmpty()
  @Matches(REGEX.PASSWORD_UPPERCASE, { message: 'password must contain at least one uppercase letter' })
  @Matches(REGEX.PASSWORD_LOWERCASE, { message: 'password must contain at least one lowercase letter' })
  @Matches(REGEX.PASSWORD_NUMBER, { message: 'password must contain at least one number' })
  @Matches(REGEX.PASSWORD_SPECIAL, {
    message: 'password must contain at least one special character',
  })
  password: string;

  @ApiPropertyOptional({ enum: Role, example: Role.DOCTOR })

  @IsUUID()
  @IsOptional()
  clinicId?: string;

  @IsEnum(Role)
  @IsOptional()
  role?: Role;
}
