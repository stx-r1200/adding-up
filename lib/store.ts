import fs from "fs";
import path from "path";
import { NotificationSettings } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const SETTINGS_FILE = path.join(DATA_DIR, "notification-settings.local.json");

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  email: { enabled: false, address: "" },
  line: { enabled: false, token: "" },
  webPush: { enabled: false },
  conditions: { minScore: 50, rsiBelow: 30, requireGoldenCross: false },
};

/**
 * Settings persist to a local JSON file — enough to demonstrate the
 * "通知設定" screen end-to-end without a database. Swap for a real store
 * (DB + per-user auth) before wiring up actual email/LINE/WebPush delivery.
 */
export function readNotificationSettings(): NotificationSettings {
  try {
    const raw = fs.readFileSync(SETTINGS_FILE, "utf-8");
    return { ...DEFAULT_NOTIFICATION_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_NOTIFICATION_SETTINGS;
  }
}

export function writeNotificationSettings(settings: NotificationSettings): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), "utf-8");
}
