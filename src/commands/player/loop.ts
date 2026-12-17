import { moonlink } from "@/api/moonlink.js";
import { setLoop } from "@/playback/playerControls.js";
import type { PrefixCommand } from "@/types/prefixCommand.js";

export const loopCommand: PrefixCommand = {
  name: "loop",
  description: "Loop the current track/queue.",
  aliases: ["lp"],

  async execute({ message, args }): Promise<void> {
    if (!message.guild) return;

    const type = args[0]?.toLowerCase();
    
    if (!type) {
      await message.reply("No type specified. Use `track`, `queue`, or `off`.");
      return;
    }

    const status = await setLoop(moonlink, message.guild.id, type);
    await message.reply(status);
  },
};