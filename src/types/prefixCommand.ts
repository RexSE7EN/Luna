import type { Message } from "discord.js";

export enum CommandType {
  GUILD = "GUILD",
  DM = "DM",
  BOTH = "BOTH",
}

export interface PrefixCommandContext {
  message: Message;
  args: string[];
}

export interface PrefixCommand<Context extends PrefixCommandContext = PrefixCommandContext> {
	name: string;
	description?: string;
	aliases?: string[];
	type?: CommandType;
	execute(context: Context): void | Promise<void>;
}
