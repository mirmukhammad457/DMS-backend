import { IsEnum, IsIn, IsOptional, IsString } from 'class-validator';
import { Role } from '@prisma/client';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetUsersQueryDto {
  @ApiPropertyOptional({ enum: Role, example: Role.DOCTOR })
  @IsEnum(Role)
  @IsOptional()
  role?: Role;

  @IsOptional()
  @IsString()
  search?: string;


  @IsOptional()
  @IsIn(['firstName', 'lastName', 'email', 'createdDate', 'updatedDate'])
  sortBy?: 'firstName' | 'lastName' | 'email' | 'createdDate' | 'updatedDate';
}
