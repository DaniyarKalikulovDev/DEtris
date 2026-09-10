import * as Haptics from 'expo-haptics';
import { getSettings } from '@/settings/store';

/**
 * The light selection tick the system gives when a picker wheel moves
 * between values. Reads the vibration setting itself so callers never have
 * to remember it and the feedback stays identical everywhere.
 */
export const selectionTick = () => {
    if (!getSettings().vibrationEnabled) return;
    Haptics.selectionAsync();
};
