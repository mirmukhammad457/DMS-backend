import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PaginationMetadataDto {
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() limit: number;
  @ApiProperty() totalPages: number;
}

export class ResponseMetadataDto {
  @ApiPropertyOptional({ type: PaginationMetadataDto })
  pagination?: PaginationMetadataDto;
}
