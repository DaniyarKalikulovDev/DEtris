import { View, Text, StyleSheet, TouchableOpacity, type GestureResponderEvent } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAudioPlayer } from 'expo-audio';
import { useSettings } from '@/settings/useSettings';
import { useMetrics, HEADER_TOP_GAP, type Metrics } from '@/layout/metrics';
import { SFX } from '@/audio/sfx';

const VERBS = ['spielen', 'spiele', 'spielst', 'spielt'];

export default function Tutorial3() {
    const insets = useSafeAreaInsets();
    const metrics = useMetrics();
    const styles = useMemo(() => makeStyles(metrics), [metrics]);
    const settings = useSettings();
    const tapPlayer = useAudioPlayer(SFX.tap);
    const [verbIndex, setVerbIndex] = useState(0);
    const navigatedRef = useRef(false);

    useFocusEffect(
        useCallback(() => {
            navigatedRef.current = false;
        }, [])
    );

    const handleVerbTap = (e: GestureResponderEvent) => {
        const isRightSide = e.nativeEvent.pageX > metrics.width / 2;
        const direction = isRightSide ? 1 : -1;
        setVerbIndex((prev) => (prev + direction + VERBS.length) % VERBS.length);
        if (!settings.soundsEnabled) return;
        // Same as the board: re-attach the source so the player is freshly
        // prepared, because a repeat play on Android often stays silent.
        tapPlayer.replace(SFX.tap);
        tapPlayer.play();
    };

    const goNext = () => {
        if (navigatedRef.current) return;
        navigatedRef.current = true;
        router.push('/tutorial4');
    };

    return (
        <LinearGradient colors={['#4A5AD1', '#0A1454']} style={styles.container}>
            <View style={[styles.header, { top: insets.top + HEADER_TOP_GAP }]}>
                <TouchableOpacity activeOpacity={0.6} onPress={() => router.back()}>
                    <Feather name="arrow-left" size={26} color="#DCDADA" style={styles.headerIcon} />
                </TouchableOpacity>
                <Text style={styles.textCount}>3/4</Text>
            </View>

            <TouchableOpacity style={styles.body} activeOpacity={1} onPress={handleVerbTap}>
                <View style={styles.contentContainer}>
                    <View style={styles.explanation}>
                        <Text style={styles.text}>Tap right side to change word, left to go back</Text>
                    </View>

                    <View style={styles.buildSentence}>

                        <View style={[styles.wordBox, styles.verb]}>
                            <Text style={styles.wordText}>{VERBS[verbIndex]}</Text>
                        </View>

                    </View>
                </View>

                <View style={styles.dividerArea}>
                    <View style={styles.zoneDivider} />
                </View>
            </TouchableOpacity>

            <View style={styles.nextContainer}>
                <TouchableOpacity activeOpacity={0.6} style={styles.nextShadow} onPress={goNext}>
                    <LinearGradient colors={['#B38704', '#FFD65D']} style={styles.nextButton}>
                        <Text style={styles.nextTitle}>Next</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </LinearGradient>
    );
}

const makeStyles = ({ contentWidth, sideGap, cellSize, vScale }: Metrics) => StyleSheet.create({
    container: {
        flex: 1,
    },

    header: {
        position: 'absolute',
        left: sideGap,
        right: sideGap,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 10,
    },

    textCount: {
        color: '#DCDADA',
        fontSize: 20,
        fontWeight: '700',
        textShadowColor: '#000',
        textShadowOffset: {
            width: 1,
            height: 1,
        },
        textShadowRadius: 1,
    },

    headerIcon: {
        textShadowColor: '#000',
        textShadowOffset: {
            width: 1,
            height: 1,
        },
        textShadowRadius: 1,
    },

    body: {
        flex: 1,
    },

    contentContainer: {
        marginTop: 250 * vScale,
        width: contentWidth,
        alignSelf: 'center',
        alignItems: 'center',
    },

    explanation: {
        width: '100%',
        height: 50,
        marginBottom: 20,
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

    buildSentence: {
        width: '100%',
        justifyContent: 'center',
        flexDirection: 'row',
    },

    // The line splits the screen into tap zones. Its gap to the button below
    // matches its gap to the green block above.
    dividerArea: {
        flex: 1,
        paddingTop: 20,
        paddingBottom: 188 * vScale,
        alignItems: 'center',
    },

    zoneDivider: {
        width: 2,
        flex: 1,
        backgroundColor: '#DCDADA',
    },

    wordBox: {
        height: cellSize,
        borderColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },

    verb: {
        backgroundColor: '#109B08',
        borderWidth: 2,
        width: cellSize * 3,
    },

    wordText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
        textShadowOffset: {
            width: 1,
            height: 1,
        },
        textShadowRadius: 1,

    },

    nextContainer: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: 190 * vScale,
    },

    nextButton: {
        height: 70,
        borderWidth: 2,
        borderColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },

    nextTitle: {
        fontSize: 26,
        fontWeight: '900',
        color: '#DCDADA',
        textShadowColor: '#000',
        textShadowOffset: {
            width: 1,
            height: 1,
        },
        textShadowRadius: 1,
    },

    nextShadow: {
        marginTop: 22 * vScale,
        width: contentWidth,
        alignSelf: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 12,
        },
        shadowOpacity: 0.25,
        shadowRadius: 16,
        elevation: 12,
    },
});
