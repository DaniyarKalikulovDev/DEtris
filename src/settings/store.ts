import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_MUSIC_TRACK_ID } from '@/audio/tracks';

export type TapSplitMode = 'vertical' | 'horizontal';

export interface Settings {
    musicEnabled: boolean;
    soundsEnabled: boolean;
    vibrationEnabled: boolean;
    ghostEnabled: boolean;
    touchSensitivity: number;
    musicTrackId: string;
    tapSplitMode: TapSplitMode;
}

const DEFAULT_SETTINGS: Settings = {
    musicEnabled: true,
    soundsEnabled: true,
    vibrationEnabled: true,
    ghostEnabled: true,
    touchSensitivity: 0.5,
    musicTrackId: DEFAULT_MUSIC_TRACK_ID,
    tapSplitMode: 'vertical',
};

const STORAGE_KEY = 'detris.settings';

let settings: Settings = { ...DEFAULT_SETTINGS };
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

export const loadSettings = async () => {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
        try {
            settings = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
        } catch {
            settings = { ...DEFAULT_SETTINGS };
        }
    }
    notify();
};

export const getSettings = () => settings;

export const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    settings = { ...settings, [key]: value };
    notify();
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
};

export const subscribeSettings = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};
