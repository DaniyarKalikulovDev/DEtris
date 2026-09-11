import { View, Text, StyleSheet, TouchableOpacity, PanResponder, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SENTENCES } from '@/data/sentences';
import { useAudioPlayer } from 'expo-audio';
import { musicPlayer, MUSIC_VOLUME } from '@/audio/music';
import { submitScore } from '@/storage/progress';
import { useSettings } from '@/settings/useSettings';
import { updateSetting } from '@/settings/store';
import * as Haptics from 'expo-haptics';
import { pauseBackgroundAnimation, startBackgroundAnimation } from '@/components/background-progress';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMetrics, getBoardMetrics, HEADER_TOP_GAP, COLS, type Metrics } from '@/layout/metrics';

const MIN_ROWS = 11;

const ZONES = {
    subject: { start: 0, width: 2, color: '#C2B116', label: 'Subject' },
    verb: { start: 2, width: 3, color: '#109B08', label: 'Verb' },
    object: { start: 5, width: 4, color: '#399AE0', label: 'Object' },
} as const;

const SLOT_ORDER: (keyof typeof ZONES)[] = ['subject', 'verb', 'object'];

const RESPAWN_DELAY = 300;
const INPUT_LOCK_DELAY = 300;
const SENTENCE_COMPLETE_DELAY = 1000;

const AXIS_LOCK_DISTANCE = 12;
const HARD_DROP_DISTANCE = 28;   // how far down the swipe must travel to count
const FLICK_VELOCITY = 0.45;     // how sharp the flick must be to drop instantly
const VERTICAL_RATIO = 1.2;      // how much downward motion must beat sideways
const RESULT_HAPTIC_DELAY = 150;

const SENTENCE_SCORE_BASE = 10;
const SENTENCE_SCORE_STREAK_STEP = 5;
const SENTENCE_SCORE_LEVEL_STEP = 5;
const sentenceScoreBase = (level: number) => SENTENCE_SCORE_BASE + Math.floor((level - 1) / 3) * SENTENCE_SCORE_LEVEL_STEP;

const randomSentence = () => Math.floor(Math.random() * SENTENCES.length);

const spawnColFor = (type: keyof typeof ZONES) => {
    const maxCol = COLS - ZONES[type].width;
    const correct = ZONES[type].start;
    const options: number[] = [];
    for (let c = 0; c <= maxCol; c++) {
        if (c !== correct) options.push(c);
    }
    return options[Math.floor(Math.random() * options.length)];
};

const shuffledSlotOrder = (): (keyof typeof ZONES)[] => {
    const arr = [...SLOT_ORDER];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
};

const hexToRgba = (hex: string, alpha: number) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const LEVEL_COLORS = [
    '#D8D8D8',
    '#CD7F32',
    '#C0C0C0',
    '#FFD700',
    '#2ECC71',
    '#40E0D0',
    '#0F52BA',
    '#E0115F',
    '#9966CC',
    '#FF8C42',
    '#FF66B2',
    '#B9F2FF',
    '#7CFFCB',
    '#FF3CAC',
    '#FF4500',
];
const levelColor = (level: number) => LEVEL_COLORS[Math.min(level, LEVEL_COLORS.length) - 1];

// Cell edges round to whole pixels and widths are the difference between two
// edges. Otherwise a fractional cell size leaves half-pixel seams between
// neighboring blocks.
const makeCellMath = (cellSize: number) => {
    const cellEdge = (n: number) => Math.round(n * cellSize);
    const cellSpan = (from: number, count: number) => cellEdge(from + count) - cellEdge(from);
    return { cellEdge, cellSpan };
};

const isRangeOccupied = (filled: (string | null)[], col: number, width: number) =>
    SLOT_ORDER.some((type, i) => {
        if (!filled[i]) return false;
        const zone = ZONES[type];
        return col < zone.start + zone.width && col + width > zone.start;
    });

const optionsFor = (type: keyof typeof ZONES, sentenceIdx: number): string[] => {
    const entry = SENTENCES[sentenceIdx];
    if (type === 'subject') return entry.subjectOptions;
    if (type === 'verb') return entry.verbOptions;
    return entry.objectOptions;
};

export default function BoardScreen() {
    const insets = useSafeAreaInsets();
    const windowMetrics = useMetrics();
    const metrics = useMemo(
        () => getBoardMetrics(windowMetrics, insets.top, insets.bottom, MIN_ROWS),
        [windowMetrics, insets.top, insets.bottom]
    );
    const styles = useMemo(() => makeStyles(metrics), [metrics]);
    const { cellEdge, cellSpan } = useMemo(() => makeCellMath(metrics.cellSize), [metrics.cellSize]);

    useEffect(() => {
        pauseBackgroundAnimation();
        return () => {
            startBackgroundAnimation();
        };
    }, []);

    const settings = useSettings();
    const settingsRef = useRef(settings);
    useEffect(() => {
        settingsRef.current = settings;
    }, [settings]);

    // PanResponder is created once and permanently captures the closures of
    // the first render, so it reads sizes through a ref rather than directly.
    const metricsRef = useRef(metrics);
    useEffect(() => {
        metricsRef.current = metrics;
    }, [metrics]);

    const mistakePlayer = useAudioPlayer(require('@/assets/sounds/mistake.mp3'));
    const rightSentencePlayer = useAudioPlayer(require('@/assets/sounds/right-sentence.mp3'));
    const gameOverPlayer = useAudioPlayer(require('@/assets/sounds/game-over.mp3'));
    const gameStartPlayer = useAudioPlayer(require('@/assets/sounds/game-start.mp3'));
    gameStartPlayer.volume = 0.6;

    // Replaying one player means seeking back to the start, and that seek is
    // async. Under rapid taps the seeks and plays overlap and the sound drops
    // out. A pool of instances fixes it: while one is still finishing, the
    // next play takes a free one.
    const tapPool = [
        useAudioPlayer(require('@/assets/sounds/tap-sound.mp3')),
        useAudioPlayer(require('@/assets/sounds/tap-sound.mp3')),
        useAudioPlayer(require('@/assets/sounds/tap-sound.mp3')),
    ];
    const landPool = [
        useAudioPlayer(require('@/assets/sounds/block.mp3')),
        useAudioPlayer(require('@/assets/sounds/block.mp3')),
    ];
    const tapIdxRef = useRef(0);
    const landIdxRef = useRef(0);

    const pendingSfxRef = useRef<ReturnType<typeof setTimeout>[]>([]);

    // Once a clip has finished, park the player back at the start while
    // nothing is waiting on it, so the next effect can play without a rewind.
    const rewindTimersRef = useRef(new Map<object, ReturnType<typeof setTimeout>>());
    const scheduleRewind = (
        player: ReturnType<typeof useAudioPlayer>,
        delay = player.duration * 1000 + 150,
        tries = 0
    ) => {
        const id = setTimeout(() => {
            rewindTimersRef.current.delete(player);
            // The delay is measured from the call to play(), not from the
            // sound actually starting, and Android can take a moment to get
            // going — most of all right after a block spawns, where the screen
            // is busy and the previous effect is still sounding. Rewinding
            // then would cut the clip off mid-sound, so wait until it has
            // really finished.
            if (!(player.currentTime > 0 && !player.playing) && tries < 12) {
                scheduleRewind(player, 150, tries + 1);
                return;
            }
            player.pause();
            player.seekTo(0).catch(() => {});
        }, delay);
        rewindTimersRef.current.set(player, id);
    };

    const playSfx = (player: ReturnType<typeof useAudioPlayer>, attempt = 0) => {
        if (!settingsRef.current.soundsEnabled) return;
        // Right after the screen opens the file is still loading. Rather than
        // drop the sound, wait for it — otherwise the start sound and the
        // first few actions are lost.
        if (!player.duration) {
            if (attempt >= 20) return;
            pendingSfxRef.current.push(setTimeout(() => playSfx(player, attempt + 1), 100));
            return;
        }
        const start = () => {
            player.play();
            scheduleRewind(player);
        };
        // A player parked at the start plays instantly; one left at the end of
        // its clip has to be rewound first, and on Android that rewind can take
        // long enough to lose the sound. scheduleRewind keeps players parked at
        // the start, so this is the path almost every effect takes.
        const pending = rewindTimersRef.current.get(player);
        if (pending) {
            clearTimeout(pending);
            rewindTimersRef.current.delete(player);
        }
        if (!player.currentTime) {
            start();
            return;
        }
        player.pause();
        player.seekTo(0).then(start).catch(() => {});
    };

    useEffect(() => {
        return () => {
            pendingSfxRef.current.forEach(clearTimeout);
            pendingSfxRef.current = [];
            rewindTimersRef.current.forEach(clearTimeout);
            rewindTimersRef.current.clear();
        };
    }, []);

    const playPooled = (
        pool: ReturnType<typeof useAudioPlayer>[],
        idxRef: React.RefObject<number>
    ) => {
        if (!settingsRef.current.soundsEnabled) return;
        const player = pool[idxRef.current % pool.length];
        idxRef.current += 1;
        playSfx(player);
    };

    const triggerHaptic = (kind: 'selection' | 'light' | 'medium' | 'success' | 'error') => {
        if (!settingsRef.current.vibrationEnabled) return;
        // selection is the light tick meant for moving between values, the
        // same one a picker wheel gives. It suits a column change.
        if (kind === 'selection') Haptics.selectionAsync();
        else if (kind === 'light') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        else if (kind === 'medium') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        else if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    };

    // iOS coalesces haptics fired in the same instant, so the result feedback
    // is offset from the landing thump to keep both distinguishable.
    const resultHapticRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const triggerResultHaptic = (kind: 'success' | 'error') => {
        if (!settingsRef.current.vibrationEnabled) return;
        if (resultHapticRef.current) clearTimeout(resultHapticRef.current);
        resultHapticRef.current = setTimeout(() => {
            triggerHaptic(kind);
            resultHapticRef.current = null;
        }, RESULT_HAPTIC_DELAY);
    };

    useEffect(() => {
        return () => {
            if (resultHapticRef.current) clearTimeout(resultHapticRef.current);
        };
    }, []);

    const [sentenceIdx, setSentenceIdx] = useState(randomSentence());
    const [slotOrder, setSlotOrder] = useState(shuffledSlotOrder());
    const [slotIdx, setSlotIdx] = useState(0);
    const [filled, setFilled] = useState<(string | null)[]>([null, null, null]);
    const [placementOrder, setPlacementOrder] = useState<(keyof typeof ZONES)[]>([]);
    const [score, setScore] = useState(0);
    const [lives, setLives] = useState(3);
    const [lines, setLines] = useState(0);
    const level = 1 + Math.floor(lines / 10);
    const [gameOver, setGameOver] = useState(false);
    const [paused, setPaused] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [sentenceComplete, setSentenceComplete] = useState(false);
    const [pendingResult, setPendingResult] = useState<'correct' | 'wrong' | null>(null);
    const rows = MIN_ROWS;
    const [streak, setStreak] = useState(0);
    const [comboVisible, setComboVisible] = useState(false);

    const [blockRow, setBlockRow] = useState(0);
    const [blockCol, setBlockCol] = useState(() => spawnColFor(slotOrder[0]));
    const [wordChoiceIdx, setWordChoiceIdx] = useState(() => {
        const options = optionsFor(slotOrder[0], sentenceIdx);
        return Math.floor(Math.random() * options.length);
    });

    const blockColRef = useRef(blockCol);
    const blockRowRef = useRef(blockRow);
    const slotIdxRef = useRef(slotIdx);
    const slotOrderRef = useRef(slotOrder);
    const sentenceIdxRef = useRef(sentenceIdx);
    const wordChoiceIdxRef = useRef(wordChoiceIdx);
    const filledRef = useRef(filled);
    const dragStartColRef = useRef(0);
    const preDropColRef = useRef(0);
    const evaluatedRef = useRef(false);
    const gameOverRef = useRef(gameOver);
    const pausedRef = useRef(paused);
    const inputLockedRef = useRef(false);

    const [hardDropping, setHardDropping] = useState(false);
    const [hardDropFromRow, setHardDropFromRow] = useState(0);
    const [fallProgress, setFallProgress] = useState(0);
    const [gravityReady, setGravityReady] = useState(false);
    const gravityDelayRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const startGravityDelay = () => {
        setGravityReady(false);
        if (gravityDelayRef.current) clearTimeout(gravityDelayRef.current);
        gravityDelayRef.current = setTimeout(() => setGravityReady(true), 400);
    };

    const wordOpacity = useRef(new Animated.Value(1)).current;
    const inputLockTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const wrongBlockOpacity = useRef(new Animated.Value(1)).current;
    const wrongBlockScale = useRef(new Animated.Value(1)).current;

    // Visibility comes back only once the block has already been moved to the
    // top. Resetting it as the new block appears applies the value at once
    // while the move lands a frame later, so the faded block flashes for an
    // instant at its old position below.
    useEffect(() => {
        wrongBlockOpacity.stopAnimation();
        wrongBlockOpacity.setValue(1);
        wrongBlockScale.stopAnimation();
        wrongBlockScale.setValue(1);
    }, [attempt]);
    const pauseOpacity = useRef(new Animated.Value(0)).current;
    const pauseScale = useRef(new Animated.Value(0.7)).current;

    useEffect(() => {
        if (paused) {
            Animated.parallel([
                Animated.timing(pauseOpacity, { toValue: 1, duration: 100, useNativeDriver: true }),
                Animated.timing(pauseScale, { toValue: 1, duration: 100, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(pauseOpacity, { toValue: 0, duration: 90, useNativeDriver: true }),
                Animated.timing(pauseScale, { toValue: 0.7, duration: 90, useNativeDriver: true }),
            ]).start();
        }
    }, [paused]);
    const slotAnim = useRef<Record<keyof typeof ZONES, { opacity: Animated.Value; scale: Animated.Value }>>({
        subject: { opacity: new Animated.Value(1), scale: new Animated.Value(1) },
        verb: { opacity: new Animated.Value(1), scale: new Animated.Value(1) },
        object: { opacity: new Animated.Value(1), scale: new Animated.Value(1) },
    }).current;

    const resetSlotAnimFor = (type: keyof typeof ZONES) => {
        slotAnim[type].opacity.stopAnimation();
        slotAnim[type].opacity.setValue(1);
        slotAnim[type].scale.stopAnimation();
        slotAnim[type].scale.setValue(1);
    };


    const heartAnim = useRef(
        [0, 1, 2].map(() => ({
            opacity: new Animated.Value(0),
            scale: new Animated.Value(0.3),
            translateY: new Animated.Value(0),
            shake: new Animated.Value(0),
        }))
    ).current;
    const heartShakeLoopRef = useRef<(Animated.CompositeAnimation | null)[]>([null, null, null]);

    const shakeHeart = (heartIndex: number) => {
        const heart = heartAnim[heartIndex];
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(heart.shake, { toValue: 1, duration: 70, useNativeDriver: true }),
                Animated.timing(heart.shake, { toValue: -1, duration: 70, useNativeDriver: true }),
            ])
        );
        heartShakeLoopRef.current[heartIndex] = loop;
        loop.start();
        Animated.timing(heart.opacity, { toValue: 0.4, duration: 500, useNativeDriver: true }).start();
    };

    const dropHeart = (heartIndex: number) => {
        heartShakeLoopRef.current[heartIndex]?.stop();
        heartShakeLoopRef.current[heartIndex] = null;
        const heart = heartAnim[heartIndex];
        heart.shake.setValue(0);
        Animated.parallel([
            Animated.timing(heart.translateY, { toValue: 40, duration: 220, useNativeDriver: true }),
            Animated.timing(heart.opacity, { toValue: 0, duration: 220, useNativeDriver: true }),
        ]).start();
    };

    const playHeartsEntrance = () => {
        heartAnim.forEach((heart, i) => {
            heartShakeLoopRef.current[i]?.stop();
            heartShakeLoopRef.current[i] = null;
            heart.opacity.stopAnimation();
            heart.opacity.setValue(0);
            heart.scale.stopAnimation();
            heart.scale.setValue(0.3);
            heart.translateY.stopAnimation();
            heart.translateY.setValue(0);
            heart.shake.stopAnimation();
            heart.shake.setValue(0);
        });
        const pops = heartAnim.map((heart) =>
            Animated.parallel([
                Animated.timing(heart.opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
                Animated.spring(heart.scale, { toValue: 1, friction: 6, tension: 140, useNativeDriver: true }),
            ])
        );
        Animated.stagger(120, pops).start();
    };

    useEffect(() => {
        playHeartsEntrance();
        startGravityDelay();
        playSfx(gameStartPlayer);
        // Measured from a constant rather than the current volume: on a quick
        // restart the screen can open while the music is still ducked, and
        // then "restoring" would return it to the ducked level.
        let duckTimeout: ReturnType<typeof setTimeout> | null = null;
        if (settingsRef.current.musicEnabled && settingsRef.current.soundsEnabled) {
            musicPlayer.volume = MUSIC_VOLUME * 0.3;
            duckTimeout = setTimeout(() => {
                musicPlayer.volume = MUSIC_VOLUME;
            }, 700);
        }
        return () => {
            if (gravityDelayRef.current) clearTimeout(gravityDelayRef.current);
            if (duckTimeout) {
                clearTimeout(duckTimeout);
                musicPlayer.volume = MUSIC_VOLUME;
            }
        };
    }, []);

    const fadeOutFilledBlocks = () => {
        (Object.keys(slotAnim) as (keyof typeof ZONES)[]).forEach((type) => {
            Animated.timing(slotAnim[type].opacity, { toValue: 0, duration: 400, delay: 300, useNativeDriver: true }).start();
            Animated.timing(slotAnim[type].scale, { toValue: 0.85, duration: 400, delay: 300, useNativeDriver: true }).start();
        });
    };

    const [pointsPopupText, setPointsPopupText] = useState<string | null>(null);
    const [linesPopupText, setLinesPopupText] = useState<string | null>(null);
    const [scorePopupColor, setScorePopupColor] = useState('#FFD65D');
    const pointsPopupOpacity = useRef(new Animated.Value(0)).current;
    const pointsPopupX = useRef(new Animated.Value(0)).current;
    const pointsPopupY = useRef(new Animated.Value(0)).current;
    const linesPopupOpacity = useRef(new Animated.Value(0)).current;
    const linesPopupX = useRef(new Animated.Value(0)).current;
    const linesPopupY = useRef(new Animated.Value(0)).current;

    const flyOutPopup = (opacity: Animated.Value, x: Animated.Value, y: Animated.Value, fromX: number, toX: number) => {
        opacity.stopAnimation();
        x.stopAnimation();
        y.stopAnimation();
        opacity.setValue(1);
        x.setValue(fromX);
        y.setValue(0);
        return Animated.parallel([
            Animated.timing(y, { toValue: -110, duration: 1300, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
            Animated.timing(x, { toValue: toX, duration: 1300, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
            Animated.sequence([
                Animated.delay(650),
                Animated.timing(opacity, { toValue: 0, duration: 550, useNativeDriver: true }),
            ]),
        ]);
    };

    const playScorePopup = (gained: number, color: string) => {
        setPointsPopupText(`+${gained}`);
        setLinesPopupText('+1 line');
        setScorePopupColor(color);
        const pointsFrom = (Math.random() - 0.5) * 50;
        const linesFrom = (Math.random() - 0.5) * 50;
        const pointsTo = pointsFrom + 40 + Math.random() * 30;
        const linesTo = linesFrom - 40 - Math.random() * 30;
        Animated.parallel([
            flyOutPopup(pointsPopupOpacity, pointsPopupX, pointsPopupY, pointsFrom, pointsTo),
            flyOutPopup(linesPopupOpacity, linesPopupX, linesPopupY, linesFrom, linesTo),
        ]).start(() => {
            setPointsPopupText(null);
            setLinesPopupText(null);
        });
    };

    const comboScale = useRef(new Animated.Value(0)).current;
    const comboOpacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (comboVisible) {
            comboScale.stopAnimation();
            comboOpacity.stopAnimation();
            comboScale.setValue(0.4);
            comboOpacity.setValue(1);
            Animated.spring(comboScale, {
                toValue: 1,
                friction: 4,
                tension: 140,
                useNativeDriver: true,
            }).start();
        } else {
            Animated.parallel([
                Animated.timing(comboScale, { toValue: 0.6, duration: 220, useNativeDriver: true }),
                Animated.timing(comboOpacity, { toValue: 0, duration: 220, useNativeDriver: true }),
            ]).start();
        }
    }, [comboVisible]);

    const runWrongCascade = (placedTypes: (keyof typeof ZONES)[], onDone: () => void) => {
        const finish = () => {
            setTimeout(onDone, 250);
        };
        setTimeout(() => {
            Animated.parallel([
                Animated.timing(wrongBlockOpacity, { toValue: 0, duration: 250, useNativeDriver: false }),
                Animated.timing(wrongBlockScale, { toValue: 0.8, duration: 250, useNativeDriver: false }),
            ]).start(() => {
                const reversed = [...placedTypes].reverse();
                if (reversed.length === 0) {
                    finish();
                    return;
                }
                const fades = reversed.map((type) =>
                    Animated.parallel([
                        Animated.timing(slotAnim[type].opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
                        Animated.timing(slotAnim[type].scale, { toValue: 0.8, duration: 200, useNativeDriver: true }),
                    ])
                );
                Animated.stagger(120, fades).start(finish);
            });
        }, 400);
    };

    useEffect(() => {
        if (gameOver || !settings.musicEnabled) {
            musicPlayer.pause();
        } else {
            musicPlayer.play();
        }
    }, [gameOver, settings.musicEnabled]);

    useEffect(() => { slotIdxRef.current = slotIdx; }, [slotIdx]);
    useEffect(() => { slotOrderRef.current = slotOrder; }, [slotOrder]);
    useEffect(() => { sentenceIdxRef.current = sentenceIdx; }, [sentenceIdx]);
    useEffect(() => { filledRef.current = filled; }, [filled]);

    useEffect(() => { blockRowRef.current = blockRow; }, [blockRow]);
    useEffect(() => { gameOverRef.current = gameOver; }, [gameOver]);
    useEffect(() => { pausedRef.current = paused; }, [paused]);

    const updateBlockCol = (col: number) => {
        blockColRef.current = col;
        setBlockCol(col);
    };

    const updateWordChoiceIdx = (idx: number) => {
        wordChoiceIdxRef.current = idx;
        setWordChoiceIdx(idx);
        wordOpacity.stopAnimation();
        wordOpacity.setValue(0.35);
        // The falling block's position is driven by React state, so its child
        // animations stay on the JS driver too — mixing drivers on one view lets
        // a re-render re-apply JS's stale value and blank the word mid-fall.
        Animated.timing(wordOpacity, {
            toValue: 1,
            duration: 120,
            easing: Easing.out(Easing.quad),
            useNativeDriver: false,
        }).start();
    };

    const boardHeight = rows * metrics.cellSize + 4;

    const gridCells = useMemo(() => {
        const cells: { key: string; r: number; c: number; dark: boolean; left: number; top: number; width: number; height: number }[] = [];
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < COLS; c++) {
                cells.push({
                    key: `${r}-${c}`,
                    r,
                    c,
                    dark: (r + c) % 2 === 0,
                    left: cellEdge(c),
                    top: cellEdge(r),
                    width: cellEdge(c + 1) - cellEdge(c),
                    height: cellEdge(r + 1) - cellEdge(r),
                });
            }
        }
        return cells;
    }, [rows, cellEdge]);

    const spawnBlock = (type: keyof typeof ZONES, forSentenceIdx: number) => {
        const col = spawnColFor(type);
        updateBlockCol(col);
        setBlockRow(0);
        setFallProgress(0);
        setPendingResult(null);
        evaluatedRef.current = false;
        const options = optionsFor(type, forSentenceIdx);
        updateWordChoiceIdx(Math.floor(Math.random() * options.length));
        inputLockedRef.current = true;
        if (inputLockTimeoutRef.current) clearTimeout(inputLockTimeoutRef.current);
        inputLockTimeoutRef.current = setTimeout(() => {
            inputLockedRef.current = false;
        }, INPUT_LOCK_DELAY);
    };

    useEffect(() => {
        return () => {
            if (inputLockTimeoutRef.current) clearTimeout(inputLockTimeoutRef.current);
        };
    }, []);

    useEffect(() => {
        if (paused || gameOver || !gravityReady) return;
        const delay = Math.max(500, 2500 - (level - 1) * 150);
        const substeps = Math.max(1, Math.min(6, Math.round(1 + (level - 1) * (5 / 14))));
        let step = Math.round(fallProgress * substeps);
        const id = setInterval(() => {
            if (evaluatedRef.current) return;
            step += 1;
            if (step >= substeps) {
                step = 0;
                setFallProgress(0);
                setBlockRow((r) => Math.min(rows - 1, r + 1));
            } else {
                setFallProgress(step / substeps);
            }
        }, delay / substeps);
        return () => clearInterval(id);
    }, [paused, gameOver, level, attempt, rows, gravityReady]);

    useEffect(() => {
        if (evaluatedRef.current || gameOver) return;

        const type = slotOrder[slotIdx];
        const width = ZONES[type].width;
        const occupied = isRangeOccupied(filled, blockCol, width);
        const landingRow = occupied ? rows - 2 : rows - 1;
        if (blockRow < landingRow) return;

        evaluatedRef.current = true;
        if (blockRow !== landingRow) {
            setBlockRow(landingRow);
        }
        setFallProgress(0);

        const options = optionsFor(type, sentenceIdx);
        const chosenWord = options[wordChoiceIdx] ?? options[0];
        const correct = !occupied && blockCol === ZONES[type].start && chosenWord === SENTENCES[sentenceIdx][type];
        setPendingResult(correct ? 'correct' : 'wrong');

        if (correct) {
            playPooled(landPool, landIdxRef);
            triggerHaptic('medium');
            const word = SENTENCES[sentenceIdx][type];
            const isLast = slotIdx === SLOT_ORDER.length - 1;
            // This slot may still hold the faded-out values from the previous
            // sentence, so it is cleared as the word lands rather than globally
            // on reset — a global reset fires while the old blocks are still
            // mounted and makes them blink before they disappear.
            resetSlotAnimFor(type);
            setFilled((prev) => {
                const next = [...prev];
                next[SLOT_ORDER.indexOf(type)] = word;
                return next;
            });
            setPlacementOrder((prev) => [...prev, type]);

            if (isLast) {
                const nextStreak = streak + 1;
                const gained = sentenceScoreBase(level) + (nextStreak - 1) * SENTENCE_SCORE_STREAK_STEP;
                setStreak(nextStreak);
                setScore((s) => s + gained);
                setLines((l) => l + 1);
                setSentenceComplete(true);
                setComboVisible(true);
                playSfx(rightSentencePlayer);
                triggerResultHaptic('success');
                playScorePopup(gained, ZONES[type].color);
                fadeOutFilledBlocks();
                const timeoutId = setTimeout(() => {
                    const newSlotOrder = shuffledSlotOrder();
                    const newSentenceIdx = randomSentence();
                    setFilled([null, null, null]);
                    setPlacementOrder([]);
                    setSlotIdx(0);
                    setSlotOrder(newSlotOrder);
                    setSentenceIdx(newSentenceIdx);
                    setSentenceComplete(false);
                    setComboVisible(false);
                    spawnBlock(newSlotOrder[0], newSentenceIdx);
                    setAttempt((a) => a + 1);
                }, SENTENCE_COMPLETE_DELAY);
                return () => clearTimeout(timeoutId);
            }

            const timeoutId = setTimeout(() => {
                const nextSlotIdx = slotIdx + 1;
                setSlotIdx(nextSlotIdx);
                spawnBlock(slotOrder[nextSlotIdx], sentenceIdx);
                setAttempt((a) => a + 1);
            }, RESPAWN_DELAY);
            return () => clearTimeout(timeoutId);
        } else {
            playSfx(mistakePlayer);
            triggerHaptic('medium');
            triggerResultHaptic('error');
            const nextLives = lives - 1;
            shakeHeart(nextLives);
            runWrongCascade(placementOrder, () => {
                const newSlotOrder = shuffledSlotOrder();
                const newSentenceIdx = randomSentence();
                setFilled([null, null, null]);
                setPlacementOrder([]);
                setSlotIdx(0);
                setSlotOrder(newSlotOrder);
                setSentenceIdx(newSentenceIdx);
                setStreak(0);
                setLives(nextLives);
                dropHeart(nextLives);
                if (nextLives <= 0) {
                    setTimeout(() => {
                        playSfx(gameOverPlayer);
                        submitScore(score);
                        setGameOver(true);
                    }, 260);
                } else {
                    spawnBlock(newSlotOrder[0], newSentenceIdx);
                    setAttempt((a) => a + 1);
                }
            });
        }
    }, [blockRow, blockCol]);

    const hardDroppedRef = useRef(false);
    const hardDropTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (hardDropTimeoutRef.current) clearTimeout(hardDropTimeoutRef.current);
        };
    }, []);

    const startHardDrop = (toRow: number) => {
        setBlockRow(toRow);
        setFallProgress(0);
        if (hardDropTimeoutRef.current) clearTimeout(hardDropTimeoutRef.current);
        hardDropTimeoutRef.current = setTimeout(() => {
            setHardDropping(false);
            hardDropTimeoutRef.current = null;
        }, 120);
    };

    const handleTap = (direction: 1 | -1) => {
        const type = slotOrderRef.current[slotIdxRef.current];
        const options = optionsFor(type, sentenceIdxRef.current);
        const nextIdx = (wordChoiceIdxRef.current + direction + options.length) % options.length;
        updateWordChoiceIdx(nextIdx);
        playPooled(tapPool, tapIdxRef);
        triggerHaptic('light');
    };


    const triggerHardDrop = () => {
        hardDroppedRef.current = true;
        const type = slotOrderRef.current[slotIdxRef.current];
        const width = ZONES[type].width;
        const occupied = isRangeOccupied(filledRef.current, blockColRef.current, width);
        const landing = occupied ? MIN_ROWS - 2 : MIN_ROWS - 1;
        setHardDropFromRow(blockRowRef.current);
        setHardDropping(true);
        startHardDrop(landing);
    };

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () =>
                !gameOverRef.current && !pausedRef.current && !evaluatedRef.current && !inputLockedRef.current,
            onPanResponderGrant: () => {
                dragStartColRef.current = blockColRef.current;
                preDropColRef.current = blockColRef.current;
                hardDroppedRef.current = false;
            },
            onPanResponderMove: (_, gesture) => {
                if (evaluatedRef.current || hardDroppedRef.current) return;

                // Horizontal movement always works, regardless of any downward
                // motion: while the finger is held the block follows it left
                // and right.
                const type = slotOrderRef.current[slotIdxRef.current];
                const width = ZONES[type].width;
                const sensitivity = settingsRef.current.touchSensitivity;
                const sensitivityMultiplier = 0.6 + sensitivity;
                const colDelta = Math.round((gesture.dx * sensitivityMultiplier) / metricsRef.current.cellSize);
                const newCol = Math.max(0, Math.min(COLS - width, dragStartColRef.current + colDelta));
                // Feedback fires on the move into a new column only, not on
                // every motion event — otherwise it would be one long rumble.
                if (newCol !== blockColRef.current) triggerHaptic('selection');
                updateBlockCol(newCol);

                // While the finger is not flying downward, treat the current
                // column as the intended one. During a sharp flick it freezes,
                // and that is the column the block returns to, so a finger
                // drifting sideways does not spoil the aim.
                if (Math.abs(gesture.vy) < FLICK_VELOCITY / 2) {
                    preDropColRef.current = newCol;
                }

            },
            onPanResponderRelease: (evt, gesture) => {
                if (hardDroppedRef.current || evaluatedRef.current) return;

                // A drop happens only on a light downward flick that lifts the
                // finger. While the finger is held the block moves strictly
                // left and right.
                const absX = Math.abs(gesture.dx);
                const absY = Math.abs(gesture.dy);
                if (
                    gesture.vy > FLICK_VELOCITY &&
                    gesture.dy > HARD_DROP_DISTANCE &&
                    absY > absX * VERTICAL_RATIO
                ) {
                    // Restore the column chosen before the throw: a flick
                    // almost always drags the finger sideways, and without
                    // this the block drifted off target.
                    updateBlockCol(preDropColRef.current);
                    triggerHardDrop();
                    return;
                }

                // A short tap with no movement changes the word.
                if (absX >= AXIS_LOCK_DISTANCE || absY >= AXIS_LOCK_DISTANCE) return;

                const isForward =
                    settingsRef.current.tapSplitMode === 'horizontal'
                        ? evt.nativeEvent.pageY > metricsRef.current.height / 2
                        : evt.nativeEvent.pageX > metricsRef.current.width / 2;
                handleTap(isForward ? 1 : -1);
            },
        })
    ).current;

    const restart = () => {
        const newSlotOrder = shuffledSlotOrder();
        const newSentenceIdx = randomSentence();
        setScore(0);
        setLives(3);
        playHeartsEntrance();
        startGravityDelay();
        setLines(0);
        setStreak(0);
        setFilled([null, null, null]);
        setPlacementOrder([]);
        setSlotIdx(0);
        setSlotOrder(newSlotOrder);
        setSentenceIdx(newSentenceIdx);
        setGameOver(false);
        spawnBlock(newSlotOrder[0], newSentenceIdx);
        setAttempt((a) => a + 1);
    };

    const currentType = slotOrder[slotIdx];
    const currentZone = ZONES[currentType];
    const currentOptions = optionsFor(currentType, sentenceIdx);
    const currentWord = currentOptions[wordChoiceIdx] ?? currentOptions[0];
    const ghostOccupied = isRangeOccupied(filled, blockCol, currentZone.width);
    const ghostRow = ghostOccupied ? rows - 2 : rows - 1;

    return (
        <LinearGradient colors={['#4A5AD1', '#0A1454']} style={styles.container} {...panResponder.panHandlers}>
            <View style={[styles.headerPanel, { paddingTop: insets.top + 5 }]}>
                <View style={styles.header}>
                    <View style={styles.statBox}>
                        <View style={styles.statHeaderStrip}>
                            <Text style={styles.statLabel}>Level</Text>
                        </View>
                        <View style={styles.statValueStrip}>
                            <Text style={styles.statValue}>{level}</Text>
                        </View>
                    </View>
                    <View style={styles.statBox}>
                        <View style={styles.statHeaderStrip}>
                            <Text style={styles.statLabel}>Lines</Text>
                        </View>
                        <View style={styles.statValueStrip}>
                            <Text style={styles.statValue}>{lines}</Text>
                        </View>
                    </View>

                    <View style={styles.scoreBox}>
                        <View style={styles.scoreHeaderStrip}>
                            <Text style={styles.scoreLabel}>Score</Text>
                        </View>
                        <View style={styles.scoreValueStrip}>
                            <Text style={styles.scoreValue}>{score}</Text>
                        </View>
                    </View>
                </View>
            </View>

            <View style={styles.headerDivider} />

            <View style={styles.controlsRow}>
                <View style={styles.livesRow}>
                    {[0, 1, 2].map((i) => (
                        <Animated.View
                            key={i}
                            style={[
                                styles.heartBox,
                                {
                                    opacity: heartAnim[i].opacity,
                                    transform: [
                                        { translateY: heartAnim[i].translateY },
                                        { scale: heartAnim[i].scale },
                                        {
                                            rotate: heartAnim[i].shake.interpolate({
                                                inputRange: [-1, 1],
                                                outputRange: ['-7deg', '7deg'],
                                            }),
                                        },
                                    ],
                                },
                            ]}
                        >
                            <Ionicons name="beer-outline" size={20} color="#FFD65D" />
                        </Animated.View>
                    ))}
                </View>

                <TouchableOpacity activeOpacity={0.6} style={styles.pauseButton} onPress={() => setPaused(true)}>
                    <Feather name="pause" size={18} color="#DCDADA" />
                </TouchableOpacity>
            </View>

            <View style={styles.body}>
                <View style={styles.contentContainer}>
                    <View style={styles.explanation}>
                        <Text style={styles.text}>{SENTENCES[sentenceIdx].en}</Text>
                    </View>

                    <View style={styles.boardArea}>
                        <View style={[styles.board, { height: boardHeight }]}>
                            {gridCells.map((cell) => (
                                <View
                                    key={cell.key}
                                    style={[
                                        styles.cell,
                                        {
                                            left: cell.left,
                                            top: cell.top,
                                            width: cell.width,
                                            height: cell.height,
                                            backgroundColor: cell.dark
                                                ? 'rgba(134, 134, 134, 0.65)'
                                                : 'rgba(223, 223, 223, 0.65)',
                                        },
                                    ]}
                                />
                            ))}

                            {settings.ghostEnabled && !gameOver && !sentenceComplete && pendingResult === null && (
                                <View
                                    style={[
                                        styles.ghostBlock,
                                        {
                                            left: cellEdge(blockCol),
                                            top: cellEdge(ghostRow),
                                            width: cellSpan(blockCol, currentZone.width),
                                            height: cellSpan(ghostRow, 1),
                                            borderColor: currentZone.color,
                                            backgroundColor: hexToRgba(currentZone.color, 0.3),
                                        },
                                    ]}
                                />
                            )}

                            {SLOT_ORDER.map((type, i) =>
                                filled[i] ? (
                                    <Animated.View
                                        key={type}
                                        style={[
                                            styles.fallingBlock,
                                            {
                                                left: cellEdge(ZONES[type].start),
                                                top: cellEdge(rows - 1),
                                                width: cellSpan(ZONES[type].start, ZONES[type].width),
                                                height: cellSpan(rows - 1, 1),
                                                backgroundColor: ZONES[type].color,
                                                opacity: slotAnim[type].opacity,
                                                transform: [{ scale: slotAnim[type].scale }],
                                            },
                                        ]}
                                    >
                                        <Text style={styles.wordText}>{filled[i]}</Text>
                                    </Animated.View>
                                ) : null
                            )}

                            {hardDropping && (
                                <LinearGradient
                                    colors={[hexToRgba(currentZone.color, 0), hexToRgba(currentZone.color, 0.55)]}
                                    style={[
                                        styles.trail,
                                        {
                                            left: cellEdge(blockCol),
                                            top: cellEdge(hardDropFromRow),
                                            width: cellSpan(blockCol, currentZone.width),
                                            height: cellEdge(blockRow) - cellEdge(hardDropFromRow),
                                        },
                                    ]}
                                />
                            )}

                            {/* Once a landing is judged correct the filled slot draws the same
                                word at the same spot, so the falling block is dropped here to
                                avoid two copies of the text stacking until the next spawn.
                                A wrong landing keeps it — its cascade animation plays on it. */}
                            {!gameOver && !sentenceComplete && pendingResult !== 'correct' && (
                                <Animated.View
                                    style={[
                                        styles.fallingBlock,
                                        {
                                            left: cellEdge(blockCol),
                                            top: cellEdge(blockRow) + fallProgress * (cellEdge(Math.min(blockRow + 1, rows - 1)) - cellEdge(blockRow)),
                                            width: cellSpan(blockCol, currentZone.width),
                                            height: cellSpan(blockRow, 1),
                                            backgroundColor: currentZone.color,
                                            // Kept as the same animated nodes across renders: swapping an
                                            // animated value for a literal can leave the last animated
                                            // value applied, spawning the next block shrunk or invisible.
                                            opacity: wrongBlockOpacity,
                                            transform: [{ scale: wrongBlockScale }],
                                            borderColor: pendingResult === 'wrong' ? '#FF3B30' : '#000',
                                        },
                                    ]}
                                >
                                    <Animated.Text style={[styles.wordText, { opacity: wordOpacity }]}>{currentWord}</Animated.Text>
                                </Animated.View>
                            )}

                            <Animated.View
                                pointerEvents="none"
                                style={[
                                    styles.comboBanner,
                                    {
                                        top: cellEdge(rows - 1),
                                        height: cellSpan(rows - 1, 1),
                                        backgroundColor: hexToRgba(levelColor(level), 0.35),
                                        borderColor: levelColor(level),
                                        opacity: comboOpacity,
                                        transform: [{ scale: comboScale }],
                                    },
                                ]}
                            >
                                <Text style={[styles.comboText, { color: levelColor(level) }]}>{streak}x</Text>
                            </Animated.View>

                            {pointsPopupText && (
                                <Animated.View
                                    pointerEvents="none"
                                    style={[
                                        styles.scorePopup,
                                        {
                                            top: cellEdge(rows - 1),
                                            width: metrics.contentWidth,
                                            opacity: pointsPopupOpacity,
                                            transform: [{ translateX: pointsPopupX }, { translateY: pointsPopupY }],
                                        },
                                    ]}
                                >
                                    <Text style={[styles.scorePopupText, { color: scorePopupColor }]}>{pointsPopupText}</Text>
                                </Animated.View>
                            )}

                            {linesPopupText && (
                                <Animated.View
                                    pointerEvents="none"
                                    style={[
                                        styles.scorePopup,
                                        {
                                            top: cellEdge(rows - 1),
                                            width: metrics.contentWidth,
                                            opacity: linesPopupOpacity,
                                            transform: [{ translateX: linesPopupX }, { translateY: linesPopupY }],
                                        },
                                    ]}
                                >
                                    <Text style={[styles.scorePopupText, { color: scorePopupColor }]}>{linesPopupText}</Text>
                                </Animated.View>
                            )}
                        </View>
                    </View>

                    <View style={styles.zoneBarFrame}>
                        <View style={styles.zoneBar}>
                            {SLOT_ORDER.map((type) => (
                                <View
                                    key={type}
                                    style={[
                                        styles.wordBox,
                                        {
                                            left: cellEdge(ZONES[type].start),
                                            width: cellSpan(ZONES[type].start, ZONES[type].width),
                                            backgroundColor: ZONES[type].color,
                                            borderLeftWidth: type === 'subject' ? 0 : 2,
                                        },
                                    ]}
                                >
                                    <Text style={styles.wordText}>{ZONES[type].label}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                </View>
            </View>

            {!gameOver && (
                <Animated.View style={[styles.pauseOverlay, { opacity: pauseOpacity }]} pointerEvents={paused ? 'auto' : 'none'}>
                    <TouchableOpacity
                        activeOpacity={1}
                        style={StyleSheet.absoluteFill}
                        onPress={() => setPaused(false)}
                    />

                    <Animated.View style={[styles.pauseCard, { transform: [{ scale: pauseScale }] }]}>
                        <TouchableOpacity activeOpacity={0.6} style={styles.pauseCloseButton} onPress={() => setPaused(false)}>
                            <Feather name="x" size={20} color="#DCDADA" />
                        </TouchableOpacity>

                        <Text style={styles.pauseTitle}>Game Paused</Text>

                        <TouchableOpacity
                            activeOpacity={0.6}
                            style={styles.leaveButton}
                            onPress={async () => {
                                // Save the high score on leaving mid-game too:
                                // submitScore writes only when the score beats
                                // the previous one, so an extra call is safe.
                                //
                                // Wait for the write before navigating away.
                                // The home screen reads the high score as it
                                // appears, and without the wait it usually won
                                // the race and read the old value — a new
                                // record showed up only on the second visit.
                                await submitScore(score);
                                router.replace('/');
                            }}
                        >
                            <LinearGradient colors={['#9E2F26', '#E4463A']} style={styles.leaveButtonGradient}>
                                <Text style={styles.leaveButtonText}>Leave Game</Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        <View style={styles.pauseToggleRow}>
                            <TouchableOpacity activeOpacity={0.6}
                                style={[styles.pauseToggle, settings.musicEnabled && styles.pauseToggleOn]}
                                onPress={() => {
                                    const next = !settings.musicEnabled;
                                    updateSetting('musicEnabled', next);
                                    if (next) musicPlayer.play();
                                    else musicPlayer.pause();
                                }}
                            >
                                <Feather name="music" size={20} color={settings.musicEnabled ? '#0B1550' : '#8A8A8A'} />
                            </TouchableOpacity>

                            <TouchableOpacity activeOpacity={0.6}
                                style={[styles.pauseToggle, settings.soundsEnabled && styles.pauseToggleOn]}
                                onPress={() => updateSetting('soundsEnabled', !settings.soundsEnabled)}
                            >
                                <Feather
                                    name={settings.soundsEnabled ? 'volume-2' : 'volume-x'}
                                    size={20}
                                    color={settings.soundsEnabled ? '#0B1550' : '#8A8A8A'}
                                />
                            </TouchableOpacity>

                            <TouchableOpacity activeOpacity={0.6}
                                style={[styles.pauseToggle, settings.vibrationEnabled && styles.pauseToggleOn]}
                                onPress={() => updateSetting('vibrationEnabled', !settings.vibrationEnabled)}
                            >
                                <MaterialCommunityIcons
                                    name={settings.vibrationEnabled ? 'vibrate' : 'vibrate-off'}
                                    size={22}
                                    color={settings.vibrationEnabled ? '#0B1550' : '#8A8A8A'}
                                />
                            </TouchableOpacity>
                        </View>
                    </Animated.View>
                </Animated.View>
            )}

            {gameOver && (
                <View style={styles.gameOverOverlay}>
                    <Text style={styles.gameOverTitle}>Game Over</Text>
                    <Text style={styles.gameOverScore}>Score: {score}</Text>
                    <TouchableOpacity activeOpacity={0.6} onPress={restart}>
                        <LinearGradient colors={['#B38704', '#FFD65D']} style={styles.restartButton}>
                            <Text style={styles.restartText}>Restart</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            )}
        </LinearGradient>
    );
}

const makeStyles = ({ contentWidth, sideGap, cellSize, isWide }: Metrics) => StyleSheet.create({
    container: {
        flex: 1,
    },

    headerPanel: {
        paddingBottom: 10,
        backgroundColor: 'rgba(82, 95, 217, 0.54)',
    },

    header: {
        marginHorizontal: sideGap,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },

    statBox: {
        borderWidth: 2,
        borderColor: '#000',
        overflow: 'hidden',
    },

    statHeaderStrip: {
        backgroundColor: '#070E3D',
        paddingHorizontal: 20,
        paddingVertical: 4,
        alignItems: 'center',
    },

    statValueStrip: {
        backgroundColor: '#1B3178',
        paddingHorizontal: 20,
        paddingVertical: 6,
        alignItems: 'center',
    },

    statLabel: {
        color: '#7FC4F0',
        fontSize: 13,
        fontWeight: '700',
    },

    statValue: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: '900',
    },

    scoreBox: {
        flex: 1,
        borderWidth: 2,
        borderColor: '#000',
        overflow: 'hidden',
    },

    scoreHeaderStrip: {
        backgroundColor: '#070E3D',
        paddingVertical: 4,
        alignItems: 'center',
    },

    scoreValueStrip: {
        backgroundColor: '#1B3178',
        paddingVertical: 6,
        alignItems: 'center',
    },

    scoreLabel: {
        color: '#7FC4F0',
        fontSize: 13,
        fontWeight: '700',
    },

    scoreValue: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: '900',
    },

    // Full width on purpose: this is the bottom edge of the header, and the
    // header is a solid band from edge to edge, like a status bar.
    headerDivider: {
        height: 2,
        width: '100%',
        backgroundColor: '#000',
    },

    controlsRow: {
        marginTop: 10,
        marginHorizontal: sideGap,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    livesRow: {
        flexDirection: 'row',
        gap: 10,
    },

    heartBox: {
        width: 40,
        height: 40,
        borderWidth: 1,
        borderColor: '#000',
        backgroundColor: 'rgba(0,0,80,1)',
        justifyContent: 'center',
        alignItems: 'center',
    },

    pauseButton: {
        width: 40,
        height: 40,
        borderWidth: 1,
        borderColor: '#000',
        backgroundColor: 'rgba(0,0,80,1)',
        justifyContent: 'center',
        alignItems: 'center',
    },

    // A wide screen leaves a lot of room below the board, where a top-aligned
    // composition looks unfinished, so the free space is split evenly above
    // and below. On a phone the slack is small and centering would push the
    // whole game down from its familiar position, so there it stays at top.
    body: {
        flex: 1,
        justifyContent: isWide ? 'center' : 'flex-start',
    },

    contentContainer: {
        marginTop: 10,
        width: contentWidth,
        alignSelf: 'center',
        alignItems: 'center',
    },

    explanation: {
        width: '100%',
        height: 50,
        marginBottom: 10,
        borderWidth: 2,
        borderColor: '#000',
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
    },

    text: {
        color: 'black',
        fontSize: 16,
        fontWeight: '700',
    },

    boardArea: {
        width: '100%',
        alignItems: 'center',
    },

    board: {
        width: contentWidth,
        borderWidth: 2,
        borderColor: '#000',
    },

    cell: {
        position: 'absolute',
        width: cellSize,
        height: cellSize,
    },

    ghostBlock: {
        position: 'absolute',
        borderWidth: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.9,
        shadowRadius: 4,
        elevation: 6,
    },

    fallingBlock: {
        position: 'absolute',
        height: cellSize,
        borderWidth: 2,
        borderColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },

    trail: {
        position: 'absolute',
    },

    comboBanner: {
        position: 'absolute',
        left: 0,
        right: 0,
        alignItems: 'center',
        justifyContent: 'center',
        borderTopWidth: 2,
        borderBottomWidth: 2,
    },

    comboText: {
        fontSize: 16,
        fontWeight: '900',
        textShadowColor: '#000',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
    },

    scorePopup: {
        position: 'absolute',
        left: 0,
        alignItems: 'center',
        justifyContent: 'center',
    },

    scorePopupText: {
        fontSize: 18,
        fontWeight: '900',
        textShadowColor: '#000',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
    },

    zoneBarFrame: {
        marginTop: 10,
        alignSelf: 'center',
        width: contentWidth,
        height: cellSize + 4,
        borderWidth: 2,
        borderColor: '#000',
    },

    zoneBar: {
        width: Math.round(COLS * cellSize),
        height: cellSize,
    },

    wordBox: {
        position: 'absolute',
        top: 0,
        height: cellSize,
        borderColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },

    wordText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
        textShadowColor: '#000',
        textShadowOffset: {
            width: 1,
            height: 1,
        },
        textShadowRadius: 1,
    },

    pauseOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        justifyContent: 'center',
        alignItems: 'center',
    },

    pauseCard: {
        width: contentWidth,
        borderWidth: 2,
        borderColor: '#000',
        backgroundColor: 'rgba(0,0,80,1)',
        alignItems: 'center',
        paddingVertical: 30,
        paddingHorizontal: 20,
    },

    pauseCloseButton: {
        position: 'absolute',
        top: 10,
        right: 10,
        width: 32,
        height: 32,
        borderWidth: 2,
        borderColor: '#DCDADA',
        backgroundColor: 'rgba(0,0,80,1)',
        justifyContent: 'center',
        alignItems: 'center',
    },

    pauseTitle: {
        color: '#FFFFFF',
        fontSize: 22,
        fontWeight: '900',
        marginBottom: 20,
    },

    leaveButton: {
        width: '100%',
        marginBottom: 20,
    },

    leaveButtonGradient: {
        borderWidth: 2,
        borderColor: '#000',
        paddingVertical: 14,
        alignItems: 'center',
    },

    leaveButtonText: {
        fontSize: 16,
        fontWeight: '900',
        color: '#FFFFFF',
        textShadowColor: '#000',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 1,
    },

    pauseToggleRow: {
        flexDirection: 'row',
        gap: 12,
    },

    pauseToggle: {
        width: 48,
        height: 48,
        borderWidth: 2,
        borderColor: '#000',
        backgroundColor: 'rgba(0,0,80,1)',
        justifyContent: 'center',
        alignItems: 'center',
    },

    pauseToggleOn: {
        backgroundColor: '#3ED17A',
    },

    gameOverOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        justifyContent: 'center',
        alignItems: 'center',
    },

    gameOverTitle: {
        color: '#FFFFFF',
        fontSize: 32,
        fontWeight: '900',
        marginBottom: 15,
    },

    gameOverScore: {
        color: '#DCDADA',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 15,
    },

    restartButton: {
        borderWidth: 2,
        borderColor: '#000',
        paddingHorizontal: 30,
        paddingVertical: 12,
    },

    restartText: {
        fontSize: 18,
        fontWeight: '900',
        color: '#FFFFFF',
        textShadowColor: '#000',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 1,
    },
});
