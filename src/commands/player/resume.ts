import { moonlink } from "@/api/moonlink.js";
import { resumePlayback } from "@/playback/playerControls.js";
import type { PrefixCommand, PrefixCommandContext } from "@/types/prefixCommand.js";

export const resumeCommand: PrefixCommand = {
  name: "resume",
  description: "Resume the current track.",

  async execute({ message, args }): Promise<void> {
    if (!message.guild) return;
    
    const status = await resumePlayback(moonlink, message.guild.id);
    await message.reply(status);
  },
};