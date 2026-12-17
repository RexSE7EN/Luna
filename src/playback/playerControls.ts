import { log } from "@/handlers/logHandler.js";
import { LogLevel, LogSource } from "@/types/logType.js";
import type { Manager } from "moonlink.js";

export interface PlayTrackInput {
  guildId: string;
  voiceChannelId: string;
  textChannelId: string;
  query: string;
  requester: unknown;
}

export async function playTrack(
  moonlink: Manager,
  { guildId, voiceChannelId, textChannelId, query, requester }: PlayTrackInput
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

export async function stopPlayback(moonlink: Manager, guildId: string): Promise<string> {
  const player = moonlink.players.get(guildId);
  if (!player) {
    return "There is no active player in this server.";
  }

  await Promise.resolve(player.destroy());
  return "Stopped playback and disconnected from the voice channel.";
}

export async function skipTrack(moonlink: Manager, guildId: string): Promise<string> {
  const player = moonlink.players.get(guildId);
  if (!player || (!player.playing && !player.paused)) {
    return "Nothing is currently playing.";
  }

  try {
    await Promise.resolve(player.skip());
    return "Skipped the current track.";
  } catch (err) {
    log(`Failed to skip track in guild ${guildId}:`, LogLevel.ERROR, LogSource.MOONLINK, err);
    return "Could not skip the current track.";
  }
}

export async function pausePlayback(moonlink: Manager, guildId: string): Promise<string> {
  const player = moonlink.players.get(guildId);
  if (!player || (!player.playing && !player.paused)) {
    return "Nothing is currently playing.";
  }
  
  if (player.paused) {
    return "Playback is already paused.";
  }
  await Promise.resolve(player.pause());
  return "Playback paused.";
}

export async function resumePlayback(moonlink: Manager, guildId: string): Promise<string> {
  const player = moonlink.players.get(guildId);
  if (!player || (!player.playing && !player.paused)) {
    return "Nothing is currently playing.";
  }
  
  if (!player.paused) {
    return "Playback is already playing.";
  }
  await Promise.resolve(player.resume());
  return "Playback resumed.";
}

export async function setLoop(moonlink: Manager, guildId: string, loopMode: string): Promise<string> {
  const player = moonlink.players.get(guildId);
  if (!player) {
    return "There is no active player in this server.";
  }

  switch (loopMode) {
    case "track":
      player.setLoop("track");
      return "Looping the current track.";
    case "queue":
      player.setLoop("queue");
      return "Looping the entire queue.";
    case "off":
      player.setLoop("off");
      return "Looping disabled.";
    default:
      return "Invalid loop mode. Use 'track', 'queue', or 'off'.";
  }
}

export async function getLyrics(moonlink: Manager, guildId: string, query?: string): Promise<string> {
  // Placeholder implementation for fetching lyrics
  // In a real implementation, you would call an external API to fetch lyrics based on the query
  return `Lyrics for **${query}** are not available at the moment.`;
}