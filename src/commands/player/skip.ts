import { moonlink } from "@/api/moonlink.js";
import { checkUser, checkVoiceChannel } from "@/utils/playerUtils.js";
import { log } from "@/handlers/logHandler.js";
import { LogLevel, LogSource } from "@/types/logType.js";
import type { PrefixCommand } from "@/types/prefixCommand.js";

export const skipCommand: PrefixCommand = {
  name: "skip",
  description: "Skip the currently playing track.",
  aliases: ["s"],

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
  
      if (player.queue.size === 0) {
        await Promise.resolve(player.stop());
        await message.reply("Skipped the current track. There are no more tracks in the queue.");
        return;
      }

      await Promise.resolve(player.skip());
      await message.reply("Skipped the current track.");

    } catch (err) {
      log(`Failed to skip track in guild ${message.guild.id}:`, LogLevel.ERROR, LogSource.MOONLINK, err);
      await message.reply("An error occurred while trying to skip the track.");
    }
  },
};