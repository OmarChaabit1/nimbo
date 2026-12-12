// Native (Android / iOS): progress lives on the device.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Remote } from './persist.types';

const KEY = 'nimbo:v1';

export async function loadLocal(): Promise<unknown> {
  try {
    const s = await AsyncStorage.getItem(KEY);
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
}

export async function saveLocal(p: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Storage full or unavailable: progress stays in memory for this session.
  }
}

export async function connectRemote(): Promise<Remote | null> {
  return null;
}
