/**
 * Logger Utility - Production-Ready Logging
 * 
 * Controlled logging system with environment-based configuration.
 * 
 * Log Levels:
 * - ERROR: Critical errors only (always logged)
 * - WARN: Warnings and errors
 * - INFO: General information, warnings, and errors (default)
 * - DEBUG: Detailed debugging information (all logs)
 * - SILENT: No output (production mode)
 * 
 * Environment Variable:
 * LOG_LEVEL=silent|error|warn|info|debug (default: info)
 * 
 * Usage:
 * ```typescript
 * import { logger } from './utils/logger';
 * 
 * logger.info('User logged in successfully');
 * logger.debug('API response:', responseData);
 * logger.warn('Deprecated method called');
 * logger.error('Database connection failed', error);
 * ```
 */

export enum LogLevel {
  SILENT = 0,
  ERROR = 1,
  WARN = 2,
  INFO = 3,
  DEBUG = 4,
}

class Logger {
  private level: LogLevel;
  private readonly useColors: boolean;

  constructor() {
    this.level = this.parseLogLevel(process.env.LOG_LEVEL);
    this.useColors = process.env.NO_COLOR !== '1';
  }

  /**
   * Parse log level from string
   */
  private parseLogLevel(level: string | undefined): LogLevel {
    if (!level) {
      return LogLevel.INFO; // Default to INFO if not set
    }
    const normalized = level.toLowerCase().trim();
    switch (normalized) {
      case 'silent':
      case 'none':
        return LogLevel.SILENT;
      case 'error':
        return LogLevel.ERROR;
      case 'warn':
      case 'warning':
        return LogLevel.WARN;
      case 'info':
        return LogLevel.INFO;
      case 'debug':
      case 'verbose':
        return LogLevel.DEBUG;
      default:
        return LogLevel.INFO;
    }
  }

  /**
   * Format timestamp
   */
  private getTimestamp(): string {
    return new Date().toISOString();
  }

  /**
   * Colorize output (optional)
   */
  private colorize(text: string, color: string): string {
    if (!this.useColors) return text;
    
    const colors: Record<string, string> = {
      red: '\x1b[31m',
      yellow: '\x1b[33m',
      blue: '\x1b[34m',
      gray: '\x1b[90m',
      reset: '\x1b[0m',
    };
    
    return `${colors[color] || ''}${text}${colors.reset}`;
  }

  /**
   * Core logging method
   */
  private log(level: LogLevel, levelName: string, color: string, ...args: any[]): void {
    if (this.level < level || this.level === LogLevel.SILENT) {
      return;
    }

    const timestamp = this.colorize(this.getTimestamp(), 'gray');
    const levelLabel = this.colorize(`[${levelName}]`, color);
    
    console.log(timestamp, levelLabel, ...args);
  }

  /**
   * Log error messages (always logged unless SILENT)
   */
  error(...args: any[]): void {
    this.log(LogLevel.ERROR, 'ERROR', 'red', ...args);
  }

  /**
   * Log warning messages
   */
  warn(...args: any[]): void {
    this.log(LogLevel.WARN, 'WARN', 'yellow', ...args);
  }

  /**
   * Log informational messages (default level)
   */
  info(...args: any[]): void {
    this.log(LogLevel.INFO, 'INFO', 'blue', ...args);
  }

  /**
   * Log debug messages (detailed information)
   */
  debug(...args: any[]): void {
    this.log(LogLevel.DEBUG, 'DEBUG', 'gray', ...args);
  }

  /**
   * Set log level programmatically
   */
  setLevel(level: LogLevel | string): void {
    this.level = typeof level === 'string' ? this.parseLogLevel(level) : level;
  }

  /**
   * Get current log level
   */
  getLevel(): LogLevel {
    return this.level;
  }

  /**
   * Check if a log level is enabled
   */
  isLevelEnabled(level: LogLevel): boolean {
    return this.level >= level && this.level !== LogLevel.SILENT;
  }
}

/**
 * Singleton logger instance
 */
export const logger = new Logger();

/**
 * Export for direct use
 */
export default logger;
