/**
 * Base URL for the backend (backend/api). Set via EXPO_PUBLIC_API_URL — Expo inlines
 * EXPO_PUBLIC_* vars into the JS bundle at build time, so it's readable here.
 *
 * On a physical device through Expo Go, `localhost` refers to the phone itself, not
 * your dev machine — use your machine's LAN IP (e.g. http://192.168.1.23:8000) or a
 * tunnel. Simulators/emulators and web can use localhost.
 */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000';
