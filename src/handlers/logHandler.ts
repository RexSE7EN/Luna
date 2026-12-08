import { Log, LogLevel, LogSource } from "@/types/logType.js";

export async function log(
  message: Log["message"],
  level: NonNullable<Log["level"]> = LogLevel.INFO,
  source: Log["source"] = LogSource.BOT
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

  const logSource = source ? `[${source.toUpperCase()}]`.replace("BOT", botName) : "";
  switch (level) {
    case LogLevel.INFO:
      console.log(`${logSource}[INFO][${timestamp}] ${message}`);
      break;
    case LogLevel.WARN:
      console.warn(`${logSource}[WARN][${timestamp}] ${message}`);
      break;
    case LogLevel.ERROR:
      console.error(`${logSource}[ERROR][${timestamp}] ${message}`);
      const backtrace = new Error().stack?.split("\n").slice(2).join("\n") || "No backtrace available";
      console.error(`${logSource}[BACKTRACE][${timestamp}] ${backtrace}`);
      break;
    case LogLevel.DEBUG:
      console.debug(`${logSource}[DEBUG][${timestamp}] ${message}`);
      break;
  }
}