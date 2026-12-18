import { moonlink } from "@/api/moonlink.js";
import { checkUser, checkVoiceChannel } from "@/utils/playerUtils.js";
import type { PrefixCommand } from "@/types/prefixCommand.js";
import { log } from "@/handlers/logHandler.js";
import { LogLevel, LogSource } from "@/types/logType.js";

export const stopCommand: PrefixCommand = {
  name: "stop",
  description: "Stop playback and disconnect Luna from the voice channel.",

  async execute({ message }): Promise<void> {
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
    
      await Promise.resolve(player.destroy());
      await message.reply("Stopped playback and disconnected from the voice channel.");

    } catch (error) {
      log(`Failed to stop playback in guild ${message.guild.id}:`, LogLevel.ERROR, LogSource.MOONLINK, error);
      await message.reply("An error occurred while trying to stop playback.");
    }

  },
};