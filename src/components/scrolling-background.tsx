import { View, StyleSheet, Image, Animated, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, type ReactNode } from 'react';
import { backgroundProgress } from './background-progress';

const PATTERN_NATIVE_WIDTH = 1442;
const PATTERN_NATIVE_HEIGHT = 1912;
const PATTERN_ASPECT = PATTERN_NATIVE_WIDTH / PATTERN_NATIVE_HEIGHT;

const ZOOM = 2;

interface Props {
    children?: ReactNode;
}

export default function ScrollingBackground({ children }: Props) {
    const { width, height } = useWindowDimensions();

    // Узор перекрывает экран с запасом и медленно ползёт по диагонали.
    // На планшете экран шире, поэтому размеры и ход панорамы пересчитываются
    // от текущего окна, а не от снятого один раз при импорте.
    const { imageWidth, imageHeight, panX, panY } = useMemo(() => {
        const h = height * ZOOM;
        const w = Math.max(h * PATTERN_ASPECT, width * ZOOM);
        return {
            imageWidth: w,
            imageHeight: h,
            panX: Math.max(0, w - width),
            panY: Math.max(0, h - height),
        };
    }, [width, height]);

    const translateX = backgroundProgress.interpolate({ inputRange: [0, 1], outputRange: [-panX, 0] });
    const translateY = backgroundProgress.interpolate({ inputRange: [0, 1], outputRange: [0, -panY] });

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#4A5AD1', '#0A1454']} style={StyleSheet.absoluteFill} />

            <Animated.View
                style={[
                    styles.pattern,
                    {
                        width: imageWidth,
                        height: imageHeight,
                        transform: [{ translateX }, { translateY }],
                    },
                ]}
            >
                <Image
                    source={require('@/assets/images/background-pattern.png')}
                    style={{ width: imageWidth, height: imageHeight }}
                    resizeMode="stretch"
                />
            </Animated.View>
            <View style={styles.content}>{children}</View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    pattern: {
        position: 'absolute',
        top: 0,
        left: 0,
    },
    content: {
        flex: 1,
    },
});
