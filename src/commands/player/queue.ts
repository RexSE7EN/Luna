import type { PrefixCommand } from "@/types/prefixCommand.js";

export const queueCommand: PrefixCommand = {
  name: "queue",
  description: "Show the music player queue",
  aliases: ["q"],

  async execute({ message, args }): Promise<void> {
    await message.reply("Template command");
  },
};