import {
  APP_DEFAULT_SETTINGS,
  APP_NAME,
  APP_VERSION,
  SETTINGS_SCHEMA_VERSION,
  type AppSettings,
} from '../config/appDefaults';
import type { FeedbackReport, GameState } from './types';

const SAVE_KEY = 'pocket_reef_save_v1';
const SETTINGS_KEY = 'pocket_reef_settings_v1';
const REPORTS_KEY = 'pocket_reef_reports_v1';

function safeGetItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

function safeRemoveItem(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedState(): GameState | null {
  const raw = safeGetItem(SAVE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || typeof parsed.coins !== 'number' || !Array.isArray(parsed.fish)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveGameState(state: GameState): void {
  try {
    safeSetItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Ignore serialization errors
  }
}

export function clearGameState(): void {
  safeRemoveItem(SAVE_KEY);
}

export function encodeSaveCode(state: GameState): string {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodeSaveCode(code: string): GameState | null {
  try {
    const trimmed = code.trim();
    if (!trimmed) return null;
    const binary = atob(trimmed);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as GameState;
    if (!parsed || typeof parsed.coins !== 'number' || !Array.isArray(parsed.fish)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function loadSettings(): AppSettings {
  const raw = safeGetItem(SETTINGS_KEY);
  if (!raw) return { ...APP_DEFAULT_SETTINGS };
  try {
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const needsV2Migration = (parsed.settingsVersion ?? 1) < SETTINGS_SCHEMA_VERSION;
    const migrated: AppSettings = {
      ...APP_DEFAULT_SETTINGS,
      ...parsed,
      settingsVersion: SETTINGS_SCHEMA_VERSION,
      offlineProgressEnabled: needsV2Migration
        ? false
        : Boolean(parsed.offlineProgressEnabled),
      parentPin: parsed.parentPin && parsed.parentPin.length >= 4
        ? parsed.parentPin
        : APP_DEFAULT_SETTINGS.parentPin,
    };
    if (needsV2Migration) {
      safeSetItem(SETTINGS_KEY, JSON.stringify(migrated));
    }
    return migrated;
  } catch {
    return { ...APP_DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  safeSetItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadFeedbackReports(): FeedbackReport[] {
  const raw = safeGetItem(REPORTS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as FeedbackReport[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFeedbackReport(report: FeedbackReport): FeedbackReport[] {
  const existing = loadFeedbackReports();
  const next = [report, ...existing].slice(0, 50);
  safeSetItem(REPORTS_KEY, JSON.stringify(next));
  return next;
}

export function clearFeedbackReports(): void {
  safeRemoveItem(REPORTS_KEY);
}

export async function dispatchFeedbackToParent(
  report: FeedbackReport,
  settings: AppSettings,
): Promise<{ delivered: 'webhook' | 'email' | 'local' }> {
  const summaryLines = [
    `[${APP_NAME} v${APP_VERSION}] ${report.type === 'bug' ? 'Bug Report' : 'Game Idea'}`,
    report.bugCategory ? `Issue: ${report.bugCategory}` : null,
    report.activityContext ? `Doing: ${report.activityContext}` : null,
    `Note: ${report.note || '(No extra note)'}`,
    `Time: ${new Date(report.createdAt).toLocaleString()}`,
  ].filter(Boolean);
  const textBody = summaryLines.join('\n');

  if (settings.parentWebhookUrl.trim()) {
    try {
      await fetch(settings.parentWebhookUrl.trim(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textBody,
          content: textBody,
          game: APP_NAME,
          version: APP_VERSION,
          report,
        }),
      });
      return { delivered: 'webhook' };
    } catch {
      // Fallback gracefully to local inbox (always already saved)
    }
  }

  if (settings.parentEmail.trim()) {
    try {
      const subject = encodeURIComponent(
        `${APP_NAME} ${report.type === 'bug' ? 'Bug Report' : 'Idea'}`,
      );
      const body = encodeURIComponent(textBody);
      window.open(`mailto:${settings.parentEmail.trim()}?subject=${subject}&body=${body}`, '_blank');
      return { delivered: 'email' };
    } catch {
      // Ignore mailto restrictions
    }
  }

  return { delivered: 'local' };
}
