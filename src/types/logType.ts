export enum LogLevel {
  INFO = "info",
  WARN = "warn",
  ERROR = "error",
  DEBUG = "debug",
}

export interface Log {
  message: string;
  level?: LogLevel;
  source?: LogSource;
}

export enum LogSource {
  BOT = "bot",
  MOONLINK = "moonlink",
}