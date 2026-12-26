import { Injectable, LogLevel } from '@nestjs/common';
import { BaseLogger } from './base.logger';

@Injectable()
export class JsonLogger extends BaseLogger {
  formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ) {
    return JSON.stringify({ level, message, optionalParams });
  }
}
