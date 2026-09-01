import { Stack } from 'expo-router';
import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { musicPlayer, setMusicTrack, restoreMusicPosition } from '@/audio/music';
import { loadSettings, getSettings } from '@/settings/store';
import { startBackgroundAnimation } from '@/components/background-progress';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    useEffect(() => {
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