import { create } from 'zustand';

import { ApiError } from '@/api/client';
import { login as apiLogin, logout as apiLogout } from '@/api/endpoints';
import { clearTokens, loadTokens, onSessionExpired, setTokens } from '@/api/session';
import type { Gatekeeper } from '@/data/types';

type AuthState = {
  status: 'loading' | 'signedOut' | 'signedIn';
  gatekeeper: Gatekeeper | null;
  hydrate: () => Promise<void>;
  signIn: (gatekeeperId: string, pin: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  signOut: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => {
  // Registered once at store creation: if a refresh-on-401 fails anywhere in the
  // app (api/client.ts), fall back to signed-out without the API layer needing to
  // import this store (see api/session.ts for why that'd be circular).
  onSessionExpired(() => set({ status: 'signedOut', gatekeeper: null }));

  return {
    status: 'loading',
    gatekeeper: null,

    hydrate: async () => {
      const { accessToken, gatekeeper } = await loadTokens();
      // The cached gatekeeper profile (saved at sign-in) lets Home/Profile render
      // immediately on cold start without a network round-trip; if the access token
      // has actually expired, the first authenticated request's refresh-then-signout
      // path (api/client.ts) will catch it and flip status back to signedOut.
      set(accessToken ? { status: 'signedIn', gatekeeper } : { status: 'signedOut', gatekeeper: null });
    },

    signIn: async (gatekeeperId, pin) => {
      try {
        const { token, refreshToken, gatekeeper } = await apiLogin(gatekeeperId.trim().toUpperCase(), pin);
        await setTokens({ token, refreshToken, gatekeeper });
        set({ status: 'signedIn', gatekeeper });
        return { ok: true };
      } catch (err) {
        // A 401 really does mean bad credentials; anything else (network failure,
        // DNS, wrong EXPO_PUBLIC_API_URL, server down) is a different problem and
        // showing "Invalid gatekeeper ID or PIN" for it is actively misleading.
        if (err instanceof ApiError && err.status === 401) {
          return { ok: false, error: 'Invalid gatekeeper ID or PIN' };
        }
        const detail = err instanceof Error ? err.message : String(err);
        return { ok: false, error: `Could not reach the server (${detail})` };
      }
    },

    signOut: async () => {
      try {
        await apiLogout();
      } catch {
        // best-effort — tokens are cleared locally regardless of whether the
        // network call succeeds, since the point is to end the local session
      }
      await clearTokens();
      set({ status: 'signedOut', gatekeeper: null });
    },
  };
});
