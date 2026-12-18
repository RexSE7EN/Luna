import type { PrefixCommand } from "@/types/prefixCommand.js";
import { moonlink } from "@/api/moonlink.js";
import { checkVoiceChannel } from "@/utils/playerUtils.js";
import { Player } from "moonlink.js";
import { log } from "@/handlers/logHandler.js";
import { LogLevel, LogSource } from "@/types/logType.js";

export const playCommand: PrefixCommand = {
  name: "play",
  description: "Search and play a track or playlist.",
  aliases: ["p"],

  async execute({ message, args }): Promise<void> {
    if (!message.guild || !message.channelId) return;

    try {
      const voiceChannel = message.member?.voice.channel;
      if (!voiceChannel) {
        await message.reply("Join a voice channel first.");
        return;
      }
  
      const guildId = message.guild.id;
      const voiceChannelId = voiceChannel.id;
      const textChannelId = message.channelId;
  
      const player =
        moonlink.players.get(guildId) ??
        moonlink.players.create({
          guildId,
          voiceChannelId,
          textChannelId,
        });
  
      if (!player.connected) {
        player.connect({ selfDeaf: true, selfMute: false });
      }
  
      if(
         !(await checkVoiceChannel(player, message))
      ) {
         return;
      }
  
      const query = args.join(" ").trim();
      if (!query) {
        await message.reply("Provide a song name or URL.");
        return;
      }
  
      const status = await playTrack(player, {
        query,
        requester: message.author,
      });
  
      await message.reply(status);

    } catch (error) {
      log(`Failed to play track in guild ${message.guild.id}:`, LogLevel.ERROR, LogSource.MOONLINK, error);
      await message.reply("An error occurred while trying to play the track.");
    }

  },
};

interface PlayTrackInput {
  query: string;
  requester: unknown;  
}

async function playTrack(
  player: Player,
  { query, requester }: PlayTrackInput
): Promise<string> {
  const formattedQuery = query.trim();
  
  if (!formattedQuery) {
    return "Please provide a search query.";
  }

  const result = await moonlink.search({
    query: formattedQuery,
    requester,
  });

  if (!result || result.loadType === "empty" || result.loadType === "error" || !result.tracks?.length) {
    return `No results found for **${query}**.`;
  }

  if (result.loadType === "playlist") {
    for (const track of result.tracks) {
      player.queue.add(track);
    }
    if (!player.playing) {
      await player.play();
    }
    return `Queued **${result.tracks.length}** tracks from **${result.playlistInfo?.name ?? "Playlist"}**.`;
  }

  const track = result.tracks[0];
  if (!track) {
    return "Could not load that track.";
  }

  player.queue.add(track);
  if (!player.playing) {
    await player.play();
  }

  return `Queued **${track.title}**.`;
}

