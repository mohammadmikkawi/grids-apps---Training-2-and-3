import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'producthub.accessToken';
const REFRESH_TOKEN_KEY = 'producthub.refreshToken';

// Native platforms use Keychain (iOS) / Android Keystore-backed storage.
// On web, keep the demo token in memory only; it is cleared on page refresh.
let webAccessToken: string | null = null;
let webRefreshToken: string | null = null;

export const tokenStorage = {
  async save(accessToken: string, refreshToken: string): Promise<void> {
    if (Platform.OS === 'web') {
      webAccessToken = accessToken;
      webRefreshToken = refreshToken;
      return;
    }

    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
  },

  async getAccessToken(): Promise<string | null> {
    if (Platform.OS === 'web') return webAccessToken;
    return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  },

  async clear(): Promise<void> {
    if (Platform.OS === 'web') {
      webAccessToken = null;
      webRefreshToken = null;
      return;
    }

    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    ]);
  },
};
