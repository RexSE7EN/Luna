import { Message } from "discord.js";
import type { Player } from "moonlink.js";

export async function checkVoiceChannel(player: Player, message: Message): Promise<boolean> {
  const user = message.member;
  if (!user) {
    await message.reply("You must be a member of the server to use this command.");
    return false;
  }
  if (user.voice.channel?.id !== player.voiceChannelId) {
    await message.reply("You must be in the same voice channel as the bot to use this command.");
    return false;
  }
  return true;
}

export async function checkUser(player: Player, message: Message): Promise<boolean> {
  const user = message.member;
  if (!user) {
    await message.reply("You must be a member of the server to use this command.");
    return false;
  }
  if (user.id !== player.current?.requester.id && !user.permissions.has("Administrator")) {
    await message.reply("You must be the requester of the current track or have Administrator permissions to use this command.");
    return false;
  }
  return true;
}
