import AsyncStorage from '@react-native-async-storage/async-storage';

const TUTORIAL_COMPLETE_KEY = 'detris.tutorialComplete';
const HIGH_SCORE_KEY = 'detris.highScore';

export const getTutorialComplete = async (): Promise<boolean> => {
    const value = await AsyncStorage.getItem(TUTORIAL_COMPLETE_KEY);
    return value === 'true';
};

export const setTutorialComplete = async (): Promise<void> => {
    await AsyncStorage.setItem(TUTORIAL_COMPLETE_KEY, 'true');
};

export const getHighScore = async (): Promise<number> => {
    const value = await AsyncStorage.getItem(HIGH_SCORE_KEY);
    return value ? parseInt(value, 10) : 0;
};

export const submitScore = async (score: number): Promise<number> => {
    const current = await getHighScore();
    if (score <= current) return current;
    await AsyncStorage.setItem(HIGH_SCORE_KEY, String(score));
    return score;
};
