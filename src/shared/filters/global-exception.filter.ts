import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { BaseErrorResponse } from '../types/base-error-response.type';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const { httpAdapter } = this.httpAdapterHost;

    const ctx = host.switchToHttp();
    const path = httpAdapter.getRequestUrl(ctx.getRequest());

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();

      const exceptionResponse = exception.getResponse();
      message = this.getExceptionMessage(exceptionResponse);
    } else if (exception instanceof Error) {
      this.logger.error(exception.message, exception.stack);
    } else {
      this.logger.error('Unknown error', exception);
    }

    const errorResponse: BaseErrorResponse = {
      message,
      path,
    };

    httpAdapter.reply(ctx.getResponse(), errorResponse, status);
  }
  private getExceptionMessage(exceptionResponse: string | object): string {
    if (typeof exceptionResponse === 'string') {
      return exceptionResponse;
    } else if (typeof exceptionResponse === 'object') {
      const { message: errorMessage } = exceptionResponse as { message?: unknown };

      if (Array.isArray(errorMessage)) {
        return errorMessage.join(', ');
      } else if (typeof errorMessage === 'string') {
        return errorMessage;
      }
    }

    return 'Internal server error';
  }
}
