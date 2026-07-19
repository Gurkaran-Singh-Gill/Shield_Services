import type { ILogger } from '../interfaces/logger.interface';
import type { LogContext } from '../../types/common';

export class ConsoleLogger implements ILogger {
  info(message: string, context?: LogContext): void {
    console.info(`[shield:info] ${message}`, context ?? '');
  }
  warn(message: string, context?: LogContext): void {
    console.warn(`[shield:warn] ${message}`, context ?? '');
  }
  error(message: string, context?: LogContext): void {
    console.error(`[shield:error] ${message}`, context ?? '');
  }
  debug(message: string, context?: LogContext): void {
    console.debug(`[shield:debug] ${message}`, context ?? '');
  }
}
