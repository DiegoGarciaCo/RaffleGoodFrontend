import * as SecureStore from 'expo-secure-store';

/**
 * Remembers which side (participant vs organization) a member last chose, so we
 * can skip the chooser on future logins. Stored per-device in SecureStore.
 */

const KEY = 'raffles.lastMode';

export type AppMode = 'participant' | 'org';

export async function getLastMode(): Promise<AppMode | null> {
  try {
    const v = await SecureStore.getItemAsync(KEY);
    return v === 'org' || v === 'participant' ? v : null;
  } catch {
    return null;
  }
}

export async function setLastMode(mode: AppMode): Promise<void> {
  try {
    await SecureStore.setItemAsync(KEY, mode);
  } catch {
    /* non-fatal — worst case we just show the chooser again next time */
  }
}
