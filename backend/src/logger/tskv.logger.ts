import { Injectable, LogLevel } from '@nestjs/common';
import { BaseLogger } from './base.logger';

function escapeValue(value: unknown): string {
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  return String(text)
    .replaceAll('\\', '\\\\')
    .replaceAll('\t', '\\t')
    .replaceAll('\n', '\\n')
    .replaceAll('\r', '\\r');
}

@Injectable()
export class TSKVLogger extends BaseLogger {
  formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ) {
    return [
      `level=${level}`,
      `message=${escapeValue(message)}`,
      `optionalParams=${escapeValue(optionalParams)}`,
    ].join('\t');
  }
}
