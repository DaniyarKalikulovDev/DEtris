import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { setAudioModeAsync } from 'expo-audio';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { musicPlayer, setMusicTrack, restoreMusicPosition } from '@/audio/music';
import { preloadSfx } from '@/audio/sfx';
import { loadSettings, getSettings } from '@/settings/store';
import { startBackgroundAnimation } from '@/components/background-progress';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    useEffect(() => {
        // Android only. There the interruption mode starts out unset, so the
        // module takes audio focus for every clip and hands it back the moment
        // the clip ends; reacquiring it for the next effect can be granted late
        // and the sound is lost. mixWithOthers skips focus handling, which is
        // what short effects want — and it is already the iOS default, where
        // setting the mode would instead switch the session category and make
        // the game play through the silent switch.
        if (Platform.OS === 'android') {
            setAudioModeAsync({ interruptionMode: 'mixWithOthers' }).catch(() => {});
        }
        preloadSfx().catch(() => {});
        startBackgroundAnimation();
        loadSettings().then(async () => {
            const settings = getSettings();
            setMusicTrack(settings.musicTrackId);
            await restoreMusicPosition();
            if (settings.musicEnabled) {
                musicPlayer.play();
            }
            SplashScreen.hideAsync();
        });
    }, []);

    return (
        <SafeAreaProvider>
            <Stack screenOptions={{ headerShown: false, gestureEnabled: false }}>
                <Stack.Screen name="index" options={{ animation: 'fade', animationDuration: 180 }} />
            </Stack>
        </SafeAreaProvider>
    );
}