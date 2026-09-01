import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMetrics, HEADER_TOP_GAP } from '@/layout/metrics';

export default function Tutorial1() {
    const insets = useSafeAreaInsets();
    const { contentWidth, sideGap, vScale } = useMetrics();
    const navigatedRef = useRef(false);

    useFocusEffect(
        useCallback(() => {
            navigatedRef.current = false;
        }, [])
    );

    const goNext = () => {
        if (navigatedRef.current) return;
        navigatedRef.current = true;
        router.push('/tutorial2');
    };

    return (
        <LinearGradient colors={['#4A5AD1', '#0A1454']} style={styles.container}>
            <View style={[styles.header, { top: insets.top + HEADER_TOP_GAP, left: sideGap, right: sideGap }]}>
                <TouchableOpacity activeOpacity={0.6} onPress={() => router.back()}>
                    <Feather name="arrow-left" size={26} color="#DCDADA" style={styles.headerIcon} />
                </TouchableOpacity>
                <Text style={styles.textCount}>1/4</Text>
            </View>

            <View style={styles.body}>
                <View style={[styles.contentContainer, { width: contentWidth, marginTop: 250 * vScale }]}>
                    <View style={[styles.explanation, { marginBottom: 60 * vScale }]}>
                        <Text style={styles.text}>Each color represents a grammatical role</Text>
                    </View>

                    <View style={styles.item}>
                        <View style={[styles.colorBox, { backgroundColor: '#C2B116' }]} />
                        <Text style={styles.textColor}> - Subject</Text>
                    </View>

                    <View style={styles.item}>
                        <View style={[styles.colorBox, { backgroundColor: '#109B08' }]} />
                        <Text style={styles.textColor}> - Verb</Text>
                    </View>

                    <View style={styles.item}>
                        <View style={[styles.colorBox, { backgroundColor: '#399AE0' }]} />
                        <Text style={styles.textColor}> - Object</Text>
                    </View>
                </View>
            </View>

            <View style={[styles.nextContainer, { height: 190 * vScale }]}>
                <TouchableOpacity activeOpacity={0.6} style={[styles.nextShadow, { width: contentWidth, marginTop: 22 * vScale }]} onPress={goNext}>
                    <LinearGradient colors={['#B38704', '#FFD65D']} style={styles.nextButton}>
                        <Text style={styles.nextTitle}>Next</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    header: {
        position: 'absolute',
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
        alignSelf: 'center',
        alignItems: 'center',
    },

    explanation: {
        width: '100%',
        height: 50,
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

    item: {
        width: '50%',
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },

    colorBox: {
        width: 50,
        height: 50,
        borderWidth: 2,
        borderColor: '#000',
    },

    textColor: {
        fontSize: 18,
        fontWeight: '700',
        color: '#DCDADA',
        textShadowColor: '#000',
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
