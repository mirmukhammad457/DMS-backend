export type PaginationMetadata = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type BaseSuccessResponse<T, K = Record<string, unknown>> = {
  data: T;
  message: string;
  metadata?: {
    pagination?: PaginationMetadata;
  } & K;
};
