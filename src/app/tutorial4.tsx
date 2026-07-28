import { View, Text, StyleSheet, TouchableOpacity, Image, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';

const VERBS = ['spielen', 'spiele', 'spielst', 'spielt'];

export default function Tutorial3() {
    const [verbIndex, setVerbIndex] = useState(0);

    const handleVerbTap = () => {
        setVerbIndex((prev) => (prev + 1) % VERBS.length);
    };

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
                <Text style={styles.textCount}>4/4</Text>
            </View>

            <View style={styles.body}>
                <View style={styles.contentContainer}>
                    <View style={styles.explanation}>
                        <Text style={styles.text}>Place the word in the correct color zone</Text>
                    </View>

                    <View style={styles.buildSentence}>

                        <TouchableOpacity onPress={handleVerbTap} style={[styles.wordBox, styles.verb]}>
                            <Text style={styles.wordText}>{VERBS[verbIndex]}</Text>
                        </TouchableOpacity>

                    </View>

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

            <View style={styles.nextContainer}>
                <TouchableOpacity style={styles.nextShadow} onPress={() => router.push('/tutorial4')}>
                    <LinearGradient colors={['#B38704', '#FFD65D']} style={styles.nextButton}>
                        <Text style={styles.nextTitle}>Start playing</Text>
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

    zoneBar: {
        width: '100%',
        marginHorizontal: 20,
        flexDirection: 'row',
    },

    wordBox: {
        height: 50,
        borderColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },

    subject: {
        backgroundColor: '#C2B116',
        width: '20%',
        borderWidth: 2,
    },

    verb: {
        backgroundColor: '#109B08',
        borderWidth: 2,
        width: '30%',
    },

    zoneVerb: {
        backgroundColor: '#109B08',
        borderBottomWidth: 2,
        borderTopWidth: 2,
        width: '30%',
    },

    object: {
        backgroundColor: '#399AE0',
        width: '50%',
        borderWidth: 2,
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
