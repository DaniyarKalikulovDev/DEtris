import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { setMusicTrack } from '@/audio/music';
import { MUSIC_TRACKS } from '@/audio/tracks';
import { useSettings } from '@/settings/useSettings';
import { updateSetting } from '@/settings/store';
import { useMetrics, HEADER_TOP_GAP } from '@/layout/metrics';
import { selectionTick } from '@/haptics';

export default function MusicTrackScreen() {
    const insets = useSafeAreaInsets();
    const { contentWidth, sideGap } = useMetrics();
    const settings = useSettings();

    const selectTrack = (id: string) => {
        updateSetting('musicTrackId', id);
        setMusicTrack(id);
        selectionTick();
    };

    return (
        <LinearGradient colors={['#4A5AD1', '#0A1454']} style={styles.container}>
            <View style={[styles.header, { top: insets.top + HEADER_TOP_GAP, left: sideGap, right: sideGap }]}>
                <TouchableOpacity activeOpacity={0.6} onPress={() => router.back()}>
                    <Feather name="arrow-left" size={26} color="#DCDADA" style={styles.headerIcon} />
                </TouchableOpacity>
                <Text style={styles.title}>Music Track</Text>
                <View style={{ width: 26 }} />
            </View>

            <ScrollView contentContainerStyle={styles.trackListContent}>
                {MUSIC_TRACKS.map((track) => {
                    const selected = settings.musicTrackId === track.id;
                    return (
                        <TouchableOpacity
                            activeOpacity={0.6}
                            key={track.id}
                            style={[styles.row, { width: contentWidth }, selected && styles.rowSelected]}
                            onPress={() => selectTrack(track.id)}
                        >
                            <Text style={[styles.rowLabel, selected && styles.rowLabelSelected]}>{track.label}</Text>
                            {selected && <Feather name="check" size={20} color="#C4A53F" />}
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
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

    trackListContent: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 15,
        paddingVertical: 100,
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

    rowSelected: {
        borderColor: '#C4A53F',
    },

    rowLabel: {
        color: '#DCDADA',
        fontSize: 16,
        fontWeight: '700',
    },

    rowLabelSelected: {
        color: '#C4A53F',
    },
});
