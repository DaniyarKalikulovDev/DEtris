import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { setTutorialComplete } from '@/storage/progress';
import { useMetrics, HEADER_TOP_GAP, COLS, type Metrics } from '@/layout/metrics';

const ROWS = 3;

const gridCells: { key: string; r: number; c: number; dark: boolean }[] = [];
for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
        gridCells.push({ key: `${r}-${c}`, r, c, dark: (r + c) % 2 === 0 });
    }
}

export default function Tutorial4() {
    const insets = useSafeAreaInsets();
    const metrics = useMetrics();
    const styles = useMemo(() => makeStyles(metrics), [metrics]);
    const navigatedRef = useRef(false);

    useFocusEffect(
        useCallback(() => {
            navigatedRef.current = false;
        }, [])
    );

    const goToBoard = () => {
        if (navigatedRef.current) return;
        navigatedRef.current = true;
        setTutorialComplete();
        router.push('/board');
    };

    return (
        <LinearGradient colors={['#4A5AD1', '#0A1454']} style={styles.container}>
            <View style={[styles.header, { top: insets.top + HEADER_TOP_GAP }]}>
                <TouchableOpacity activeOpacity={0.6} onPress={() => router.back()}>
                    <Feather name="arrow-left" size={26} color="#DCDADA" style={styles.headerIcon} />
                </TouchableOpacity>
                <Text style={styles.textCount}>4/4</Text>
            </View>

            <View style={styles.body}>
                <View style={styles.contentContainer}>
                    <View style={styles.explanation}>
                        <Text style={styles.text}>Drag to move, swipe down to drop the word</Text>
                    </View>

                    <View style={styles.board}>
                        {gridCells.map((cell) => (
                            <View
                                key={cell.key}
                                style={[
                                    styles.cell,
                                    {
                                        left: cell.c * metrics.cellSize,
                                        top: cell.r * metrics.cellSize,
                                        backgroundColor: cell.dark
                                            ? 'rgba(134, 134, 134, 0.4)'
                                            : 'rgba(223, 223, 223, 0.4)',
                                    },
                                ]}
                            />
                        ))}

                        <View style={styles.boardWord}>
                            <Text style={styles.wordText}>spielt</Text>
                        </View>
                    </View>

                    <View style={styles.zoneBarFrame}>
                        <View style={styles.zoneBar}>
                            <View style={[styles.wordBox, styles.subject]}>
                                <Text style={styles.wordText}>Subject</Text>
                            </View>
                            <View style={[styles.wordBox, styles.zoneVerb]}>
                                <Text style={styles.wordText}>Verb</Text>
                            </View>
                            <View style={[styles.wordBox, styles.object]}>
                                <Text style={styles.wordText}>Object</Text>
                            </View>
                        </View>
                    </View>
                </View>
            </View>

            <View style={styles.nextContainer}>
                <TouchableOpacity activeOpacity={0.6} style={styles.nextShadow} onPress={goToBoard}>
                    <LinearGradient colors={['#B38704', '#FFD65D']} style={styles.nextButton}>
                        <Text style={styles.nextTitle}>Start playing</Text>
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

    board: {
        alignSelf: 'center',
        marginBottom: 12,
        width: contentWidth,
        height: cellSize * ROWS + 4,
        borderWidth: 2,
        borderColor: '#000',
    },

    cell: {
        position: 'absolute',
        width: cellSize,
        height: cellSize,
    },

    boardWord: {
        position: 'absolute',
        left: cellSize * 2,
        top: cellSize * (ROWS - 1),
        width: cellSize * 3,
        height: cellSize,
        backgroundColor: '#109B08',
        borderWidth: 2,
        borderColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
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

    zoneVerb: {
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
