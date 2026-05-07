import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationQueryDto } from '#/shared/dto/pagination-query.dto';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class GetClinicsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 'central', description: 'search by clinic name' })
  @IsString()
  @IsOptional()
  @MaxLength(120)
  search?: string;


  @IsOptional()
  @IsIn(['name', 'createdDate', 'updatedDate'])
  sortBy?: 'name' | 'createdDate' | 'updatedDate';
}
