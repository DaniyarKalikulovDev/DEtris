import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSettings } from '@/settings/store';
import { MUSIC_TRACKS, DEFAULT_MUSIC_TRACK_ID } from './tracks';

const POSITION_KEY = 'detris.musicPosition';

/** Базовая громкость музыки. Приглушение всегда считается от неё,
 *  иначе повторное приглушение поверх приглушенной ступенчато уводит громкость в ноль. */
export const MUSIC_VOLUME = 0.35;

const defaultTrack = MUSIC_TRACKS.find((track) => track.id === DEFAULT_MUSIC_TRACK_ID)!;

const isClient = Platform.OS !== 'web' || typeof window !== 'undefined';

const noopPlayer = {
    loop: false,
    volume: 0,
    playing: false,
    currentTime: 0,
    play() {},
    pause() {},
    replace() {},
    seekTo: async () => {},
} as unknown as AudioPlayer;

export const musicPlayer = isClient ? createAudioPlayer(defaultTrack.source) : noopPlayer;
musicPlayer.loop = true;
musicPlayer.volume = MUSIC_VOLUME;

export const setMusicTrack = (id: string) => {
    const track = MUSIC_TRACKS.find((t) => t.id === id);
    if (!track) return;
    const wasPlaying = musicPlayer.playing;
    musicPlayer.replace(track.source);
    musicPlayer.loop = true;
    musicPlayer.volume = MUSIC_VOLUME;
    if (wasPlaying) musicPlayer.play();
};

export const restoreMusicPosition = async () => {
    const raw = await AsyncStorage.getItem(POSITION_KEY);
    if (!raw) return;
    try {
        const saved = JSON.parse(raw) as { trackId: string; position: number };
        if (saved.trackId === getSettings().musicTrackId && saved.position > 0) {
            await musicPlayer.seekTo(saved.position);
        }
    } catch {
        // Ignore malformed/legacy data.
    }
};

const saveMusicPosition = () => {
    AsyncStorage.setItem(
        POSITION_KEY,
        JSON.stringify({ trackId: getSettings().musicTrackId, position: musicPlayer.currentTime })
    );
};

if (isClient) {
    AppState.addEventListener('change', (state) => {
        if (state !== 'active') saveMusicPosition();
    });

    setInterval(saveMusicPosition, 5000);
}
