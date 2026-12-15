import { readFile } from "node:fs/promises";

export interface AppConfig {
  prefix: string;
  version: string;
  sync_commands_globally: boolean;
  status_update_interval: number;
  statuses: { type: string; activity: string; text: string }[];
  owners: number[];
  debug: boolean;
}

const [configJson, packageJson] = await Promise.all([
  readFile(new URL("../config.json", import.meta.url), "utf8"),
  readFile(new URL("../package.json", import.meta.url), "utf8"),
]);

export const config: AppConfig = {
  ...JSON.parse(configJson),
  version: JSON.parse(packageJson).version,
};