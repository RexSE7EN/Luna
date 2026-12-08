import { Collection } from "discord.js";
import { readdir, stat } from "node:fs/promises";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import type { PrefixCommand, PrefixCommandContext } from "@/types/prefixCommand.js";
import { log } from "@/handlers/logHandler.js";
import { LogLevel } from "@/types/logType.js";

export interface CommandRegistry {
  commands: Collection<string, PrefixCommand>;
  aliases: Collection<string, string>;
}

function extractCommand(
  mod: Record<string, unknown>
): PrefixCommand<PrefixCommandContext> | undefined {
  const candidates = [mod.default, mod.command, ...Object.values(mod)];

  for (const candidate of candidates) {
    if (
      candidate &&
      typeof candidate === "object" &&
      "name" in candidate &&
      typeof candidate.name === "string" &&
      "execute" in candidate &&
      typeof candidate.execute === "function"
    ) {
      return candidate as PrefixCommand<PrefixCommandContext>;
    }
  }

  return undefined;
}

export async function loadPrefixCommands(commandsDir: string): Promise<CommandRegistry> {
  const commands = new Collection<string, PrefixCommand>();
  const aliases = new Collection<string, string>();

  const entries = await readdir(commandsDir, { recursive: true });

  for (const entry of entries) {
    const modulePath = join(commandsDir, entry);
    const info = await stat(modulePath).catch(() => null);
    if (!info?.isFile()) continue;

    const fileName = basename(entry);
    if (fileName.startsWith("_")) continue;
    if (!fileName.endsWith(".ts") && !fileName.endsWith(".js")) continue;
    if (
      fileName.endsWith(".d.ts") ||
      fileName.endsWith(".test.ts") ||
      fileName.endsWith(".spec.ts") ||
      fileName.endsWith(".test.js") ||
      fileName.endsWith(".spec.js")
    ) {
      continue;
    }

    const mod = (await import(pathToFileURL(modulePath).href)) as Record<string, unknown>;
    const command = extractCommand(mod);

    if (!command?.name || typeof command.execute !== "function") {
      log(`[commandLoader] Skipped "${entry}" (missing command export with name and execute).`, LogLevel.WARN);
      continue;
    }

    const key = command.name.toLowerCase();
    commands.set(key, command);

    if (command.aliases) {
      for (const alias of command.aliases) {
        aliases.set(alias.toLowerCase(), key);
      }
    }
  }

  return { commands, aliases };
}