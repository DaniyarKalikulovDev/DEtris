import { View, Text, StyleSheet, TouchableOpacity, Image, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { router } from 'expo-router';

export default function HomeScreen() {
    return (
        <ImageBackground
            source={require('@/assets/images/Background.png')}
            resizeMode="cover"
            style={styles.container}
        >
                <View style={styles.leaderboardCard}>
                    <Text style={styles.cardTitle}>Friends leaderboard <MaterialCommunityIcons name="podium" size={14} color="#DCDADA" /></Text>

                    <Text style={styles.leaderboardText}>1. Max - 1500</Text>
                    <Text style={styles.leaderboardText}>2. Chris - 900</Text>
                    <Text style={styles.youText}>3. You - 0</Text>
                </View>

                    <View style={styles.streakCard}>
                        <Text style={styles.streakText}><Feather name="calendar" size={14} color="#DCDADA"/> 1 day streak</Text>
                    </View>

                    <TouchableOpacity style={styles.friendsButton}>
                        <Feather name="user-plus" size={24} color="#DCDADA"/>
                    </TouchableOpacity>

            <View style={styles.logoContainer}>
                <Image
                    source={require('@/assets/images/Logo.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
            </View>

            <View style={styles.bottomContainer}>
                <TouchableOpacity style={styles.playShadow} onPress={() => router.push('/tutorial1')}>
                    <LinearGradient colors={['#B38704', '#FFD65D']} style={styles.playButton}>
                        <Text style={styles.playTitle}>Play</Text>
                        <Text style={styles.playSubtitle}>level - 1</Text>
                    </LinearGradient>
                </TouchableOpacity>

                <View style={styles.navigationContainer}>

                    <TouchableOpacity style={styles.navItem} onPress={() => router.replace('/')}>
                        <Feather name="home" size={22} color="#E6C24A" />
                        <Text style={[styles.navText, { color: '#E6C24A' }]}>Home</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.navItem} onPress={() => router.replace('/levels')}>
                        <Feather name="book" size={22} color="#8A8A8A" />
                        <Text style={[styles.navText, { color: '#8A8A8A' }]}>Learn</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.navItem} onPress={() => router.replace('/board')}>
                        <Feather name="trending-up" size={22} color="#8A8A8A" />
                        <Text style={[styles.navText, { color: '#8A8A8A' }]}>Board</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.navItem} onPress={() => router.replace('/more')}>
                        <Feather name="menu" size={22} color="#8A8A8A" />
                        <Text style={[styles.navText, { color: '#8A8A8A' }]}>More</Text>
                    </TouchableOpacity>

                </View>
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    leaderboardCard: {
        position: 'absolute',
        top: 80,
        left: 20,
        width: 190,
        height: 110,
        borderWidth: 1,
        borderColor: '#DCDADA',
        justifyContent: 'center',
        paddingLeft: 10,
        backgroundColor: 'rgba(0,0,80,1)',
    },

    cardTitle: {
        color: '#DCDADA',
        fontSize: 14,
        fontWeight: '700',
        marginBottom: 8,
    },

    leaderboardText: {
        color: '#DCDADA',
        fontSize: 16,
        fontWeight: '700',
    },

    youText: {
        color: '#E6C24A',
        fontSize: 16,
        fontWeight: '700',
    },

    streakCard: {
        position: 'absolute',
        top: 80,
        right: 20,
        borderWidth: 1,
        borderColor: '#DCDADA',
        padding: 10,
        backgroundColor: 'rgba(37,72,155,1)',
    },

    streakText: {
        color: '#DCDADA',
        fontSize: 14,
        fontWeight: '700',
    },

    friendsButton: {
        position: 'absolute',
        top: 145,
        right: 20,
        width: 45,
        height: 45,
        borderWidth: 1,
        borderColor: '#DCDADA',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(37,72,155,1)',
    },

    logoContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },

    logo: {
        width: 260,
        height: 120,
    },

    bottomContainer: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: 190,
        backgroundColor: 'rgba(4, 33, 103, 0.8)',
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

    playSubtitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#DCDADA',
        textShadowColor: '#000',
        textShadowOffset: {
            width: 1,
            height: 1,
        },
        textShadowRadius: 1,
    },

    playShadow: {
        marginTop: 15,
        marginHorizontal: 20,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 12,
        },
        shadowOpacity: 0.25,
        shadowRadius: 16,
        elevation: 12,
    },

    navigationContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 30,
        marginHorizontal: 20,
    },

    navItem: {
        alignItems: 'center',
    },

    navText: {
        fontSize: 12,
        marginTop: 4,
        fontWeight: '700',
    },
});
