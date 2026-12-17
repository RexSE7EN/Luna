import * as winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import { Log, LogLevel, LogSource } from "@/types/logType.js";
import { config } from "@/config.js";

const fileTransport = new DailyRotateFile({
  dirname: "logs",
  filename: "%DATE%.log",
  datePattern: "YYYY-MM-DD",
  maxFiles: "14d",       // Keep 14 days, then remove older files
  maxSize: "20m",        // Also rotate if a daily file exceeds 20 MB
  zippedArchive: true,   // Compress rotated files
});

fileTransport.on("error", (error) => {
  console.error("Log file transport error:", error);
});

export const logger = winston.createLogger({
  level: "debug",
  format: winston.format.printf(({ level, message }) => `${message}`),
  transports: [
    new winston.transports.Console(),
    fileTransport,
  ],
});

logger.on("error", (error) => {
  console.error("Logger error:", error);
});

const debugMode = config.debug;;

export async function log(
  message: Log["message"],
  level: NonNullable<Log["level"]> = LogLevel.INFO,
  source: Log["source"] = LogSource.BOT,
  error?: unknown
): Promise<void> {
  const botName = "LUNA";
  //const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const timestamp = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    // timeZoneName: "short",
  })
    .format(new Date())
    .replace(",", "");

  if (level === LogLevel.DEBUG && !debugMode) {
    return;
  }

  const logSource = source ? `[${source.toUpperCase()}]`.replace("BOT", botName) : "";

  let logMessage = `[${timestamp}]${logSource}[${level.toUpperCase()}] ${message}`;

  if (level === LogLevel.ERROR) {
    const stack =
      error instanceof Error
        ? error.stack
        : new Error().stack?.split("\n").slice(2).join("\n");

    if (stack) {
      logMessage += `\n${logSource}[BACKTRACE][${timestamp}]\n${stack}`;
    }
  }

  switch (level) {
    case LogLevel.WARN:
      logger.warn(logMessage);
      break;
    case LogLevel.ERROR:
      logger.error(logMessage);
      break;
    case LogLevel.DEBUG:
      logger.debug(logMessage);
      break;
    default:
      logger.info(logMessage);
  }
}