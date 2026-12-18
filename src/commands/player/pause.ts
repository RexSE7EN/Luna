import { moonlink } from "@/api/moonlink.js";
import { log } from "@/handlers/logHandler.js";
import { checkUser, checkVoiceChannel } from "@/utils/playerUtils.js";
import { LogLevel, LogSource } from "@/types/logType.js";
import type { PrefixCommand } from "@/types/prefixCommand.js";

export const pauseCommand: PrefixCommand = {
  name: "pause",
  description: "Pause the current track.",

  async execute({ message, args }): Promise<void> {
    if (!message.guild) return;

    try {
      const player = moonlink.players.get(message.guild.id);
      if (!player) {
        await message.reply("There is no active player in this server.");
        return;
      }
  
      if(
        !(await checkVoiceChannel(player, message)) ||
        !(await checkUser(player, message))
      ) {
        return;
      }
  
      if (player.paused) {
        await message.reply("Playback is already paused.");
        return;
      }
      await Promise.resolve(player.pause());
      await message.reply("⏸️ Playback paused.");
      
    } catch (error) {
      log(`Failed to pause playback in guild ${message.guild.id}:`, LogLevel.ERROR, LogSource.MOONLINK, error);
      await message.reply("An error occurred while trying to pause playback.");
    }
  },
};