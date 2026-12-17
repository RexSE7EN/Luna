import type { Message } from "discord.js";
import { config } from "@/config.js";
import type { CommandRegistry } from "@/handlers/commandRegistry.js";
import { LogLevel, LogSource } from "@/types/logType.js";
import { log } from "@/handlers/logHandler.js";

const botPrefix = config.prefix?.trim() || "ln?";

export async function handlePrefixMessage(message: Message, registry: CommandRegistry): Promise<void> {
  if (message.author.bot || !message.guild || !message.content.startsWith(botPrefix)) {
    return;
  }

  const body = message.content.slice(botPrefix.length).trim();
  if (!body) return;

  const [rawName, ...args] = body.split(/\s+/);
  const name = rawName?.toLowerCase();
  if (!name) return;

  const commandName = registry.aliases.get(name) ?? name;
  const command = registry.commands.get(commandName);

  if (!command) {
    await message.reply(`Unknown command: \`${name}\``).catch(() => {});
    return
  }

  try {
    await command.execute({ message }, args);
  } catch (error) {
    await log(`Error executing command "${command.name}"`, LogLevel.ERROR, LogSource.BOT, error);
    await message.reply("An error occurred while executing the command.");
  }
}