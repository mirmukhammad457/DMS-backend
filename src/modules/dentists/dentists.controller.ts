import { Controller, Get, Query } from '@nestjs/common';
import { GetDentistsQueryDto } from './dto/get-dentists-query.dto';
import { BaseSuccessResponse } from '#/shared/types/response.type';
import { DentistService } from './dentists.service';
import { DentistPublicDto } from './dto/dentist.dto';

@Controller('dentists')
export class DentistsController {
  constructor(private readonly dentistService: DentistService) {}

  @Get()
  async getDentists(@Query() query: GetDentistsQueryDto): Promise<BaseSuccessResponse<DentistPublicDto[]>> {
    const dentists = await this.dentistService.getDentists(query.search);

    const mapped = dentists.map((d) => {
      const clinicRelation = d.clinics[0];

      return {
        id: d.id,
        name: `${d.firstName} ${d.lastName}`,
        clinic: clinicRelation
          ? {
              id: clinicRelation.clinic.id,
              clinic: clinicRelation.clinic.name,
            }
          : {
              id: null,
              clinic: 'Unknown Clinic',
            },
      };
    });

    return {
      data: mapped,
      message: 'Dentists retrieved successfully',
    };
  }
}
