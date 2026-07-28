import { View, Text, StyleSheet, TouchableOpacity, Image, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { router } from 'expo-router';

export default function Tutorial1() {
    return (
        <ImageBackground
            source={require('@/assets/images/Background.png')}
            resizeMode="cover"
            style={styles.container}
        >
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Feather name="arrow-left" size={24} color="#DCDADA" />
                </TouchableOpacity>
                <Text style={styles.textCount}>1/4</Text>
            </View>

            <View style={styles.body}>
                <View style={styles.contentContainer}>
                    <View style={styles.explanation}>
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

            <View style={styles.nextContainer}>
                <TouchableOpacity style={styles.nextShadow} onPress={() => router.push('/tutorial2')}>
                    <LinearGradient colors={['#B38704', '#FFD65D']} style={styles.nextButton}>
                        <Text style={styles.nextTitle}>Next</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    header: {
        position: 'absolute',
        top: 80,
        left: 20,
        right: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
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

    body: {
        flex: 1,
    },

    contentContainer: {
        marginTop: 250,
        width: '90%',
        alignSelf: 'center',
        alignItems: 'center',
    },

    explanation: {
        width: '100%',
        height: 50,
        marginBottom: 40,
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
        height: 190,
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
});
