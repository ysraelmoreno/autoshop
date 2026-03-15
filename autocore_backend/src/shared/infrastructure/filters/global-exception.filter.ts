import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      response.status(status).json(
        typeof body === 'string' ? { statusCode: status, message: body } : body,
      );
      return;
    }

    this.logger.error(
      exception instanceof Error ? exception.message : 'Unknown error',
      exception instanceof Error ? exception.stack : undefined,
    );

    const status = this.inferStatus(exception);

    response.status(status).json({
      statusCode: status,
      message: 'Internal server error',
    });
  }

  private inferStatus(exception: unknown): number {
    if (!(exception instanceof Error)) return HttpStatus.INTERNAL_SERVER_ERROR;

    const msg = exception.message.toLowerCase();
    const name = exception.constructor.name;

    if (name === 'PrismaClientKnownRequestError') {
      const code = (exception as any).code as string | undefined;
      if (code === 'P2002') return HttpStatus.CONFLICT;
      if (code === 'P2025') return HttpStatus.NOT_FOUND;
    }

    if (msg.includes('not found')) return HttpStatus.NOT_FOUND;
    if (msg.includes('already exists') || msg.includes('duplicate'))
      return HttpStatus.CONFLICT;
    if (msg.includes('invalid credentials') || msg.includes('unauthorized'))
      return HttpStatus.UNAUTHORIZED;
    if (msg.includes('forbidden') || msg.includes('access denied'))
      return HttpStatus.FORBIDDEN;
    if (msg.includes('optimistic locking') || msg.includes('version conflict'))
      return HttpStatus.CONFLICT;

    return HttpStatus.INTERNAL_SERVER_ERROR;
  }
}
