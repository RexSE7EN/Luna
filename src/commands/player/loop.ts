import { moonlink } from "@/api/moonlink.js";
import { log } from "@/handlers/logHandler.js";
import { checkVoiceChannel, checkUser } from "@/utils/playerUtils.js";
import { LogLevel, LogSource } from "@/types/logType.js";
import type { PrefixCommand } from "@/types/prefixCommand.js";

export const loopCommand: PrefixCommand = {
  name: "loop",
  description: "Loop the current track/queue.",
  aliases: ["lp"],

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

      const loopMode = args[0]?.toLowerCase();
      
      if (!loopMode) {
        await message.reply("No type specified. Use `track`, `queue`, or `off`.");
        return;
      }
      
      let responseMessage: string;

      switch (loopMode) {
        case "track":
          player.setLoop("track");
          responseMessage = "🔁 Looping the current track.";
          break;
        case "queue":
          player.setLoop("queue");
          responseMessage = "🔁 Looping the entire queue.";
          break;
        case "off":
          player.setLoop("off");
          responseMessage = "🔁 Looping disabled.";
          break;
        default:
          responseMessage = "Invalid loop mode. Use 'track', 'queue', or 'off'.";
      }
      await message.reply(responseMessage);

    } catch (error) {
      log(`Failed to set loop type in guild ${message.guild.id}:`, LogLevel.ERROR, LogSource.MOONLINK, error);
      await message.reply("An error occurred while trying to loop the track.");
    }

  },
};