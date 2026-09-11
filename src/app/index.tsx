import { View, Text, StyleSheet, TouchableOpacity, Image, Share, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getTutorialComplete, getHighScore } from '@/storage/progress';
import ScrollingBackground from '@/components/scrolling-background';
import SettingsModal from '@/components/settings-modal';
import { useMetrics, HEADER_TOP_GAP } from '@/layout/metrics';

// No country code: Apple sends each person to their own storefront. A /kz/
// or /us/ link would drop the recipient into a foreign store in another
// language.
const APP_STORE_URL = 'https://apps.apple.com/app/id6805521254';
// Matches the opening line of the App Store description, so the phrase read
// here is the one seen after following the link.
const INVITE_TEXT = 'Check out DEtris — learn German grammar by playing!';

const BOTTOM_PANEL_HEIGHT = 190;
// Matches the iOS splash imageWidth in app.json and therefore does not scale:
// otherwise the logo would jump in size on a tablet during the hand-off.
// Android cannot reach this size — the system crops its splash icon to a
// 192dp circle, so there the logo stays smaller.
const LOGO_WIDTH = 230;
const LOGO_ASPECT = 1200 / 336;

export default function HomeScreen() {
    const insets = useSafeAreaInsets();
    const { contentWidth, sideGap, vScale } = useMetrics();
    const [highScore, setHighScore] = useState(0);
    const [settingsVisible, setSettingsVisible] = useState(false);

    useFocusEffect(
        useCallback(() => {
            getHighScore().then(setHighScore);
        }, [])
    );

    const handlePlay = async () => {
        const tutorialDone = await getTutorialComplete();
        router.push(tutorialDone ? '/board' : '/tutorial1');
    };

    const handleInvite = () => {
        // On iOS the link goes in its own field, which lets Messages and Mail
        // expand it into an app card with the icon. Android ignores the url
        // field, so there the link has to live inside the message text.
        Share.share(
            Platform.OS === 'ios'
                ? { message: INVITE_TEXT, url: APP_STORE_URL }
                : { message: `${INVITE_TEXT}\n\n${APP_STORE_URL}` }
        );
    };

    return (
        <ScrollingBackground>
                    <View style={[styles.recordCard, { top: insets.top + HEADER_TOP_GAP, left: sideGap }]}>
                        <Text style={styles.cardTitle}>Highest Score</Text>
                        <Text style={styles.recordValue}>{highScore}</Text>
                    </View>

                    <TouchableOpacity activeOpacity={0.6} style={[styles.friendsButton, { top: insets.top + HEADER_TOP_GAP, right: sideGap }]} onPress={handleInvite}>
                        <Feather name="user-plus" size={24} color="#DCDADA"/>
                    </TouchableOpacity>

                    <TouchableOpacity activeOpacity={0.6} style={[styles.settingsButton, { top: insets.top + HEADER_TOP_GAP + 50, right: sideGap }]} onPress={() => setSettingsVisible(true)}>
                        <Feather name="settings" size={24} color="#DCDADA"/>
                    </TouchableOpacity>

            <View style={styles.logoContainer}>
                <Image
                    source={require('@/assets/images/Logo.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
            </View>

            <View style={[styles.bottomContainer, { height: BOTTOM_PANEL_HEIGHT * vScale }]}>
                <TouchableOpacity activeOpacity={0.6} style={[styles.playShadow, { width: contentWidth, marginTop: 22 * vScale }]} onPress={handlePlay}>
                    <LinearGradient colors={['#B38704', '#FFD65D']} style={styles.playButton}>
                        <Text style={styles.playTitle}>Play</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>

            <SettingsModal visible={settingsVisible} onClose={() => setSettingsVisible(false)} />
        </ScrollingBackground>
    );
}

const styles = StyleSheet.create({
    recordCard: {
        position: 'absolute',
        width: 160,
        borderWidth: 1,
        borderColor: '#DCDADA',
        paddingHorizontal: 10,
        paddingVertical: 14,
        backgroundColor: 'rgba(0,0,80,1)',
    },

    cardTitle: {
        color: '#DCDADA',
        fontSize: 14,
        lineHeight: 16,
        fontWeight: '700',
        marginBottom: 14,
    },

    recordValue: {
        color: '#C4A53F',
        fontSize: 24,
        lineHeight: 26,
        fontWeight: '900',
    },

    friendsButton: {
        position: 'absolute',
        width: 40,
        height: 40,
        borderWidth: 1,
        borderColor: '#DCDADA',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,80,1)',
        zIndex: 10,
    },

    settingsButton: {
        position: 'absolute',
        width: 40,
        height: 40,
        borderWidth: 1,
        borderColor: '#DCDADA',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,80,1)',
        zIndex: 10,
    },

    logoContainer: {
        // Centered against the full screen on purpose: the native splash centers
        // the same logo the same way, so it stays put during the hand-off.
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },

    logo: {
        width: LOGO_WIDTH,
        height: LOGO_WIDTH / LOGO_ASPECT,
    },

    bottomContainer: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
    },

    playButton: {
        height: 70,
        borderWidth: 2,
        borderColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },

    playTitle: {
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

    playShadow: {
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
