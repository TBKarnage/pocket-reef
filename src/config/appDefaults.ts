export const APP_NAME = 'Pocket Reef';
export const APP_SLUG = 'pocket-reef';
export const APP_VERSION = '1.1.0';
export const SETTINGS_SCHEMA_VERSION = 2;

export interface AppSettings {
  settingsVersion?: number;
  soundEnabled: boolean;
  offlineProgressEnabled: boolean;
  parentWebhookUrl: string;
  parentEmail: string;
  parentPin: string;
}

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

export const APP_DEFAULT_SETTINGS: AppSettings = {
  settingsVersion: SETTINGS_SCHEMA_VERSION,
  soundEnabled: true,
  offlineProgressEnabled: false,
  parentWebhookUrl: env.VITE_PARENT_WEBHOOK_URL ?? '',
  parentEmail: env.VITE_PARENT_EMAIL ?? '',
  parentPin: env.VITE_PARENT_PIN && env.VITE_PARENT_PIN.trim().length >= 4
    ? env.VITE_PARENT_PIN.trim()
    : '1234',
};
