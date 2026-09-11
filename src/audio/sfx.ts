import { preload } from 'expo-audio';

export const SFX = {
    mistake: require('@/assets/sounds/mistake.mp3'),
    rightSentence: require('@/assets/sounds/right-sentence.mp3'),
    gameOver: require('@/assets/sounds/game-over.mp3'),
    gameStart: require('@/assets/sounds/game-start.mp3'),
    tap: require('@/assets/sounds/tap-sound.mp3'),
    block: require('@/assets/sounds/block.mp3'),
};

/**
 * Decodes every effect once at startup. Each play re-attaches its source to
 * get a freshly prepared player, and without the cache that would mean
 * decoding the file again every time.
 */
export function preloadSfx() {
    return Promise.all(Object.values(SFX).map((source) => preload(source)));
}
