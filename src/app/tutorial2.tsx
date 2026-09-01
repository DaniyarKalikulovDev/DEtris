import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMetrics, HEADER_TOP_GAP, COLS, type Metrics } from '@/layout/metrics';

export default function Tutorial2() {
    const insets = useSafeAreaInsets();
    const metrics = useMetrics();
    const styles = useMemo(() => makeStyles(metrics), [metrics]);
    const navigatedRef = useRef(false);

    useFocusEffect(
        useCallback(() => {
            navigatedRef.current = false;
        }, [])
    );

    const goNext = () => {
        if (navigatedRef.current) return;
        navigatedRef.current = true;
        router.push('/tutorial3');
    };

    return (
        <LinearGradient colors={['#4A5AD1', '#0A1454']} style={styles.container}>
            <View style={[styles.header, { top: insets.top + HEADER_TOP_GAP }]}>
                <TouchableOpacity activeOpacity={0.6} onPress={() => router.back()}>
                    <Feather name="arrow-left" size={26} color="#DCDADA" style={styles.headerIcon} />
                </TouchableOpacity>
                <Text style={styles.textCount}>2/4</Text>
            </View>

            <View style={styles.body}>
                <View style={styles.contentContainer}>
                    <View style={styles.explanation}>
                        <Text style={styles.text}>Translate and build the sentence</Text>
                    </View>
                    <Text style={styles.sentenceText}>He plays the game</Text>

                    <Feather name="arrow-down" size={28} color="#DCDADA" style={styles.arrow} />

                    <View style={styles.zoneBarFrame}>
                        <View style={styles.zoneBar}>
                            <View style={[styles.wordBox, styles.subject]}>
                                <Text style={styles.wordText}>er</Text>
                            </View>

                            <View style={[styles.wordBox, styles.verb]}>
                                <Text style={styles.wordText}>spielt</Text>
                            </View>

                            <View style={[styles.wordBox, styles.object]}>
                                <Text style={styles.wordText}>das Spiel</Text>
                            </View>
                        </View>
                    </View>
                </View>
            </View>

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

    sentenceText: {
        color: '#DCDADA',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 10,
        textShadowOffset: {
            width: 1,
            height: 1,
        },
        textShadowRadius: 1,
    },

    arrow: {
        marginBottom: 10,
    },

    zoneBarFrame: {
        alignSelf: 'center',
        width: contentWidth,
        height: cellSize + 4,
        borderWidth: 2,
        borderColor: '#000',
    },

    zoneBar: {
        width: cellSize * COLS,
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

    subject: {
        left: 0,
        width: cellSize * 2,
        backgroundColor: '#C2B116',
    },

    verb: {
        left: cellSize * 2,
        width: cellSize * 3,
        backgroundColor: '#109B08',
        borderLeftWidth: 2,
    },

    object: {
        left: cellSize * 5,
        width: cellSize * 4,
        backgroundColor: '#399AE0',
        borderLeftWidth: 2,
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
