import { moonlink } from "@/api/moonlink.js";
import { pausePlayback } from "@/playback/playerControls.js";
import type { PrefixCommand, PrefixCommandContext } from "@/types/prefixCommand.js";

export const pauseCommand: PrefixCommand = {
  name: "pause",
  description: "Pause the current track.",

  async execute({ message, args }): Promise<void> {
    if (!message.guild) return;

    const status = await pausePlayback(moonlink, message.guild.id);
    await message.reply(status);
  },
};