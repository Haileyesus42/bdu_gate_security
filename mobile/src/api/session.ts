import * as SecureStore from 'expo-secure-store';

import type { Gatekeeper } from '@/data/types';

const ACCESS_KEY = 'bit-hw-verification.access-token';
const REFRESH_KEY = 'bit-hw-verification.refresh-token';
const GATEKEEPER_KEY = 'bit-hw-verification.gatekeeper';

/**
 * Owns token persistence + in-memory cache, independent of the Zustand auth store.
 * api/client.ts needs read/write access to tokens (to attach headers and to refresh
 * on 401) without importing the store — stores/auth.ts imports *this* module and the
 * API layer, not the other way around, which is what keeps that import graph acyclic.
 */

let accessToken: string | null = null;
let refreshToken: string | null = null;
let expiredListeners: Array<() => void> = [];

export async function loadTokens(): Promise<{
  accessToken: string | null;
  refreshToken: string | null;
  gatekeeper: Gatekeeper | null;
}> {
  accessToken = await SecureStore.getItemAsync(ACCESS_KEY);
  refreshToken = await SecureStore.getItemAsync(REFRESH_KEY);
  const gatekeeperJson = await SecureStore.getItemAsync(GATEKEEPER_KEY);
  return { accessToken, refreshToken, gatekeeper: gatekeeperJson ? JSON.parse(gatekeeperJson) : null };
}

export async function setTokens(tokens: {
  token: string;
  refreshToken: string;
  /** Omitted on a plain refresh (the refresh response doesn't include it) — the
   * cached profile from the last real login is left as-is in that case. */
  gatekeeper?: Gatekeeper;
}): Promise<void> {
  accessToken = tokens.token;
  refreshToken = tokens.refreshToken;
  await SecureStore.setItemAsync(ACCESS_KEY, tokens.token);
  await SecureStore.setItemAsync(REFRESH_KEY, tokens.refreshToken);
  if (tokens.gatekeeper) {
    await SecureStore.setItemAsync(GATEKEEPER_KEY, JSON.stringify(tokens.gatekeeper));
  }
}

export async function clearTokens(): Promise<void> {
  accessToken = null;
  refreshToken = null;
  await SecureStore.deleteItemAsync(ACCESS_KEY);
  await SecureStore.deleteItemAsync(REFRESH_KEY);
  await SecureStore.deleteItemAsync(GATEKEEPER_KEY);
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function getRefreshToken(): string | null {
  return refreshToken;
}

/** Fires when a 401 survives a refresh attempt — the store uses this to drop back to
 * signed-out without the API layer needing to know the store exists. */
export function onSessionExpired(listener: () => void): () => void {
  expiredListeners.push(listener);
  return () => {
    expiredListeners = expiredListeners.filter((l) => l !== listener);
  };
}

export function notifySessionExpired(): void {
  expiredListeners.forEach((listener) => listener());
}
