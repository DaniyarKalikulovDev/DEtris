import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { musicPlayer } from '@/audio/music';
import { useSettings } from '@/settings/useSettings';
import { updateSetting } from '@/settings/store';
import { useMetrics, HEADER_TOP_GAP } from '@/layout/metrics';
import { selectionTick } from '@/haptics';

interface Props {
    visible: boolean;
    onClose: () => void;
}

export default function SettingsModal({ visible, onClose }: Props) {
    const insets = useSafeAreaInsets();
    const { contentWidth, sideGap, height } = useMetrics();
    const settings = useSettings();
    const translateY = useRef(new Animated.Value(-height)).current;

    // Height is in the dependencies so that on a window resize the closed
    // panel jumps past the new screen edge instead of peeking out at the top.
    useEffect(() => {
        Animated.timing(translateY, {
            toValue: visible ? 0 : -height,
            duration: visible ? 340 : 460,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
        }).start();
    }, [visible, height]);

    const toggleMusic = (value: boolean) => {
        updateSetting('musicEnabled', value);
        if (value) {
            musicPlayer.play();
        } else {
            musicPlayer.pause();
        }
    };

    const setFlag = (key: 'soundsEnabled' | 'vibrationEnabled' | 'ghostEnabled', value: boolean) => {
        updateSetting(key, value);
    };

    const setTapSplit = (horizontal: boolean) => {
        updateSetting('tapSplitMode', horizontal ? 'horizontal' : 'vertical');
    };

    // A row can be pressed two ways: anywhere on it, or on the switch itself.
    // The system switch ticks on its own when pressed directly, so our own
    // feedback goes on the row only — otherwise the switch would give two.
    // The tick comes after the write: turn vibration on and you feel the
    // confirmation, turn it off and there is silence, the value already new.
    const pressRow = (apply: () => void) => () => {
        apply();
        selectionTick();
    };

    return (
        <Animated.View
            style={[styles.overlay, { transform: [{ translateY }] }]}
            pointerEvents={visible ? 'auto' : 'none'}
        >
            <LinearGradient colors={['#4A5AD1', '#0A1454']} style={styles.gradient}>
                <View style={[styles.header, { top: insets.top + HEADER_TOP_GAP, left: sideGap, right: sideGap }]}>
                    <TouchableOpacity activeOpacity={0.6} onPress={onClose}>
                        <Feather name="arrow-left" size={26} color="#DCDADA" style={styles.headerIcon} />
                    </TouchableOpacity>
                    <Text style={styles.title}>Settings</Text>
                    <View style={{ width: 26 }} />
                </View>

                <View style={styles.body}>
                    <TouchableOpacity activeOpacity={0.6} style={[styles.row, { width: contentWidth }]} onPress={pressRow(() => toggleMusic(!settings.musicEnabled))}>
                        <Text style={styles.rowLabel}>Music</Text>
                        <Switch
                            value={settings.musicEnabled}
                            onValueChange={toggleMusic}
                            trackColor={{ false: '#3A3A3A', true: '#C4A53F' }}
                            thumbColor="#C4A53F"
                        />
                    </TouchableOpacity>

                    <TouchableOpacity activeOpacity={0.6} style={[styles.row, { width: contentWidth }]} onPress={pressRow(() => setFlag('soundsEnabled', !settings.soundsEnabled))}>
                        <Text style={styles.rowLabel}>Sounds</Text>
                        <Switch
                            value={settings.soundsEnabled}
                            onValueChange={(value) => setFlag('soundsEnabled', value)}
                            trackColor={{ false: '#3A3A3A', true: '#C4A53F' }}
                            thumbColor="#C4A53F"
                        />
                    </TouchableOpacity>

                    <TouchableOpacity activeOpacity={0.6} style={[styles.row, { width: contentWidth }]} onPress={pressRow(() => setFlag('vibrationEnabled', !settings.vibrationEnabled))}>
                        <Text style={styles.rowLabel}>Vibration</Text>
                        <Switch
                            value={settings.vibrationEnabled}
                            onValueChange={(value) => setFlag('vibrationEnabled', value)}
                            trackColor={{ false: '#3A3A3A', true: '#C4A53F' }}
                            thumbColor="#C4A53F"
                        />
                    </TouchableOpacity>

                    <TouchableOpacity activeOpacity={0.6} style={[styles.row, { width: contentWidth }]} onPress={pressRow(() => setFlag('ghostEnabled', !settings.ghostEnabled))}>
                        <Text style={styles.rowLabel}>Ghost piece</Text>
                        <Switch
                            value={settings.ghostEnabled}
                            onValueChange={(value) => setFlag('ghostEnabled', value)}
                            trackColor={{ false: '#3A3A3A', true: '#C4A53F' }}
                            thumbColor="#C4A53F"
                        />
                    </TouchableOpacity>

                    <TouchableOpacity
                        activeOpacity={0.6}
                        style={[styles.row, { width: contentWidth }]}
                        onPress={pressRow(() => setTapSplit(settings.tapSplitMode !== 'horizontal'))}
                    >
                        <Text style={styles.rowLabel}>Horizontal tap zones</Text>
                        <Switch
                            value={settings.tapSplitMode === 'horizontal'}
                            onValueChange={setTapSplit}
                            trackColor={{ false: '#3A3A3A', true: '#C4A53F' }}
                            thumbColor="#C4A53F"
                        />
                    </TouchableOpacity>

                    <View style={[styles.sliderBox, { width: contentWidth }]}>
                        <Text style={styles.rowLabel}>Touch sensitivity</Text>
                        <Slider
                            style={styles.slider}
                            minimumValue={0}
                            maximumValue={1}
                            value={settings.touchSensitivity}
                            onSlidingComplete={(value) => updateSetting('touchSensitivity', value)}
                            minimumTrackTintColor="#C4A53F"
                            maximumTrackTintColor="#3A3A3A"
                            thumbTintColor="#C4A53F"
                        />
                    </View>

                    <TouchableOpacity activeOpacity={0.6} style={[styles.row, { width: contentWidth }]} onPress={() => router.push('/music-track')}>
                        <Text style={styles.rowLabel}>Music Track</Text>
                        <Feather name="chevron-right" size={24} color="#DCDADA" />
                    </TouchableOpacity>
                </View>
            </LinearGradient>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 20,
    },

    gradient: {
        flex: 1,
    },

    header: {
        position: 'absolute',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 10,
    },

    title: {
        color: '#DCDADA',
        fontSize: 20,
        fontWeight: '700',
        textShadowColor: '#000',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 1,
    },

    headerIcon: {
        textShadowColor: '#000',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 1,
    },

    body: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 15,
    },

    row: {
        minHeight: 58,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#DCDADA',
        backgroundColor: 'rgba(0,0,80,1)',
        paddingHorizontal: 16,
        paddingVertical: 14,
    },

    sliderBox: {
        borderWidth: 2,
        borderColor: '#DCDADA',
        backgroundColor: 'rgba(0,0,80,1)',
        paddingHorizontal: 16,
        paddingVertical: 14,
    },

    slider: {
        width: '100%',
        marginTop: 8,
    },

    rowLabel: {
        color: '#DCDADA',
        fontSize: 16,
        fontWeight: '700',
    },
});
