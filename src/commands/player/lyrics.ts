import { moonlink } from "@/api/moonlink.js";
import type { PrefixCommand } from "@/types/prefixCommand.js";

export const lyricsCommand: PrefixCommand = {
  name: "lyrics",
  description: "Display the lyrics of the current track/specified song.",
  aliases: ["ly"],

  async execute({ message, args }): Promise<void> {
    if (!message.guild) return;

    const query = args.join(" ").trim();
    if (!query) {
      await message.reply("Provide a song name to get lyrics.");
      return;
    }

    await message.reply(query);
  },
};