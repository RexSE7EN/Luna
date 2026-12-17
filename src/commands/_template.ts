import type { PrefixCommand } from "@/types/prefixCommand.js";

export const templateCommand: PrefixCommand = {
  name: "command_name",
  description: "command_description",
  aliases: ["command_alias"],

  async execute({ message, args }): Promise<void> {
    await message.reply("Template command");
  },
};