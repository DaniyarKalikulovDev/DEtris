import * as Haptics from 'expo-haptics';
import { getSettings } from '@/settings/store';

/**
 * Лёгкий щелчок выбора — тот же, что даёт система при прокрутке колёсика
 * значений. Настройку вибрации читает сам, чтобы вызывающему коду не
 * приходилось про неё помнить и чтобы отклик везде был одинаковый.
 */
export const selectionTick = () => {
    if (!getSettings().vibrationEnabled) return;
    Haptics.selectionAsync();
};
