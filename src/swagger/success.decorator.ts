import { applyDecorators, type Type } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import { PaginationMetadataDto, ResponseMetadataDto } from './response.models';

type ApiSuccessOptions = {
  status?: number;
  isArray?: boolean;
  nullableData?: boolean;
  pagination?: boolean;
};

type ModelType = Type<unknown>;
type SchemaObject = Record<string, unknown>;

function isModel(value: unknown): value is ModelType {
  return typeof value === 'function';
}

function pickOptions(
  modelOrOptions?: ModelType | ApiSuccessOptions,
  maybeOptions?: ApiSuccessOptions,
): ApiSuccessOptions {
  if (isModel(modelOrOptions)) return maybeOptions ?? {};
  if (!modelOrOptions) return {};
  return modelOrOptions;
}

function pickModel(modelOrOptions?: ModelType | ApiSuccessOptions): ModelType | undefined {
  return isModel(modelOrOptions) ? modelOrOptions : undefined;
}

function buildBaseDataSchema(model: ModelType, isArray: boolean): SchemaObject {
  return isArray ? { type: 'array', items: { $ref: getSchemaPath(model) } } : { $ref: getSchemaPath(model) };
}

function buildDataSchema(model: ModelType | undefined, options: ApiSuccessOptions): SchemaObject {
  // If no model => data is null (Auth endpoints)
  if (!model) return { type: 'null' };

  const base = buildBaseDataSchema(model, options.isArray === true);
  return options.nullableData === true ? { anyOf: [base, { type: 'null' }] } : base;
}

function buildDecorators(model?: ModelType) {
  // Always include metadata models, include entity model only if present
  return model
    ? [ApiExtraModels(model, ResponseMetadataDto, PaginationMetadataDto)]
    : [ApiExtraModels(ResponseMetadataDto, PaginationMetadataDto)];
}

function buildResponseSchema(dataSchema: SchemaObject, pagination: boolean) {
  const properties: SchemaObject = {
    data: dataSchema,
    message: { type: 'string' },
  };

  if (pagination) {
    properties.metadata = { $ref: getSchemaPath(ResponseMetadataDto) };
  }

  return {
    type: 'object',
    properties,
    required: pagination ? ['data', 'message', 'metadata'] : ['data', 'message'],
  };
}

export function ApiSuccess<TModel extends ModelType>(
  modelOrOptions?: TModel | ApiSuccessOptions,
  maybeOptions?: ApiSuccessOptions,
) {
  const model = pickModel(modelOrOptions);
  const options = pickOptions(modelOrOptions, maybeOptions);

  const status = options.status || 200;
  const pagination = options.pagination === true;

  const dataSchema = buildDataSchema(model, options);
  const schema = buildResponseSchema(dataSchema, pagination) as unknown as Record<string, unknown>;

  return applyDecorators(
    ...buildDecorators(model),
    ApiResponse({
      status,
      schema,
    }),
  );
}
