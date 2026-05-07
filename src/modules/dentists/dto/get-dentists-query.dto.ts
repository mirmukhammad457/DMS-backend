import { IsOptional, IsString } from 'class-validator';

export class GetDentistsQueryDto {
    @IsOptional()
    @IsString()
    search?: string;
}