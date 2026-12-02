import { EmbedBuilder } from "discord.js";
import type { PrefixCommand } from "@/types/prefixCommand.js";

export const pingCommand: PrefixCommand = {
  name: "ping",
  description: "Check the bot's latency and the status of the audio nodes.",

  async execute({ message }): Promise<void> {

    const embed = new EmbedBuilder()
      .setTitle("Bot Status (PONG!)")
      .setColor(0xed4245)
      .setTimestamp();

      embed.setDescription(`**Gateway Ping:** ${message.client.ws.ping}ms`);

    await message.reply({ embeds: [embed] });
  },
};