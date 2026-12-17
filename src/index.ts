import { Client, Events, GatewayIntentBits } from "discord.js";
import { initializeMoonlink, moonlink } from "@/api/moonlink.js";
import { config } from "@/config.js";
import { fileURLToPath } from "node:url";
import { loadPrefixCommands } from "@/handlers/commandRegistry.js";
import { handlePrefixMessage } from "@/handlers/commandHandler.js";
import { LogLevel, LogSource } from "@/types/logType.js";
import { log } from "@/handlers/logHandler.js";
import { redactString } from "@/utils/privacy.js";

async function main(): Promise<void> {
  await log("Bot is starting..");
  await log(`Bot version: ${config.version}`, LogLevel.INFO);
  await log(`Bot prefix: ${config.prefix}`, LogLevel.INFO);
  await log(`Debug mode: ${config.debug}`, LogLevel.INFO);
  
  const token = process.env.DISCORD_TOKEN;
  if (!token) {
    await log("Missing DISCORD_TOKEN in environment variables.", LogLevel.ERROR);
    process.exitCode = 1;
    return;
  }

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.GuildVoiceStates,
    ],
  });

  const commandsDir = fileURLToPath(new URL("./commands", import.meta.url));
  const registry = await loadPrefixCommands(commandsDir);

  initializeMoonlink(client);

  moonlink.on("nodeReady", (node) => {
    log(`NodeLink ready: ${redactString(node.host)}:${node.port}`, LogLevel.INFO, LogSource.MOONLINK);
  });

  moonlink.on("nodeError", (node, error) => {
    const redactedHost = redactString(node.host);
    const errorText = String(error);
    const sanitizedError = node.host
      ? errorText.replaceAll(node.host, redactedHost)
      : errorText;

    log(`NodeLink error on ${redactedHost}:${node.port}: ${sanitizedError}`, LogLevel.WARN, LogSource.MOONLINK);
  });

  client.once(Events.ClientReady, (readyClient) => {
    log(`Logged in as ${readyClient.user.tag} (${registry.commands.size} commands loaded)`, LogLevel.INFO);
  });

  client.on(Events.MessageCreate, async (message) => {
    try {
      await handlePrefixMessage(message, registry);
    } catch (err) {
      log(`Error handling prefix command`, LogLevel.ERROR, LogSource.BOT, err);
      if (!message.author.bot && message.guild) {
        await message.reply("Something went wrong running that command.").catch(() => {});
      }
    }
  });

  await client.login(token);
}

main().catch((error: unknown) => {
  log(`Bot startup failed. Please check your bot config.`, LogLevel.ERROR, LogSource.BOT, error);
  process.exitCode = 1;
});