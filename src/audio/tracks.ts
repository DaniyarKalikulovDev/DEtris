export interface MusicTrack {
    id: string;
    label: string;
    source: number;
}

export const MUSIC_TRACKS: MusicTrack[] = [
    { id: 'detris', label: 'DEtris Theme', source: require('@/assets/sounds/music/Detris.mp3') },
    { id: '8-bit', label: '8-Bit', source: require('@/assets/sounds/music/8-bit.mp3') },
    { id: 'adventure', label: 'Adventure', source: require('@/assets/sounds/music/adventure.mp3') },
    { id: 'chiptune', label: 'Chiptune', source: require('@/assets/sounds/music/chiptune.mp3') },
    { id: 'fantasia', label: 'Fantasia', source: require('@/assets/sounds/music/fantasia.mp3') },
    { id: 'palace', label: 'Palace', source: require('@/assets/sounds/music/palace.mp3') },
    { id: 'royal', label: 'Royal', source: require('@/assets/sounds/music/royal.mp3') },
    { id: 'rush', label: 'Rush', source: require('@/assets/sounds/music/rush.mp3') },
];

export const DEFAULT_MUSIC_TRACK_ID = 'detris';
