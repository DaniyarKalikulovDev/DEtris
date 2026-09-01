import { Animated, Easing } from 'react-native';

export const backgroundProgress = new Animated.Value(0);

const CYCLE_DURATION_MS = 90000;

let running = false;
let target: 0 | 1 = 1;

const runCycle = () => {
    backgroundProgress.stopAnimation((current) => {
        if (!running) return;
        const distance = Math.abs(target - current);
        const duration = Math.max(50, distance * CYCLE_DURATION_MS);
        Animated.timing(backgroundProgress, {
            toValue: target,
            duration,
            easing: Easing.linear,
            useNativeDriver: true,
        }).start(({ finished }) => {
            if (!running) return;
            if (finished) target = target === 1 ? 0 : 1;
            runCycle();
        });
    });
};

export const startBackgroundAnimation = () => {
    if (running) return;
    running = true;
    runCycle();
};

export const pauseBackgroundAnimation = () => {
    running = false;
    backgroundProgress.stopAnimation();
};
