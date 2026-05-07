import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ApiSuccess } from '#/swagger/success.decorator';
import { ClinicDto } from '../dto/clinic.dto';
import { UpdateClinicSwaggerDto } from '../dto/update-clinic.swagger.dto';

export function ApiClinicsController() {
  return applyDecorators(ApiTags('Clinics'), ApiBearerAuth('access-token'));
}

export function ApiCreateClinic() {
  return applyDecorators(
    ApiOperation({ summary: 'Create clinic (SUPERADMIN)' }),
    ApiSuccess(ClinicDto, { status: 201 }),
  );
}

export function ApiGetClinics() {
  return applyDecorators(
    ApiOperation({ summary: 'Get clinics list' }),
    ApiQuery({ name: 'search', required: false, type: String }),
    ApiSuccess(ClinicDto, { isArray: true }),
  );
}

export function ApiGetClinic() {
  return applyDecorators(
    ApiOperation({ summary: 'Get clinic by id' }),
    ApiParam({ name: 'id', format: 'uuid' }),
    ApiSuccess(ClinicDto),
  );
}

export function ApiUpdateClinic() {
  return applyDecorators(
    ApiOperation({ summary: 'Update clinic' }),
    ApiParam({ name: 'id', format: 'uuid' }),
    ApiBody({ type: UpdateClinicSwaggerDto }),
    ApiSuccess(ClinicDto),
  );
}

export function ApiDeleteClinic() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete clinic' }),
    ApiParam({ name: 'id', format: 'uuid' }),
    ApiSuccess(ClinicDto),
  );
}
