import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { christmasTreeImage } from './christmas-tree-image';
import { AccessibilityInfo, Animated, AppState, Easing, Image, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { isChristmasThemeActive } from '@eduotaga/utils';

export function useChristmasTheme() {
  const [active, setActive] = useState(() => isChristmasThemeActive());
  useEffect(() => {
    const sync = () => setActive(isChristmasThemeActive());
    sync();
    const timer = setInterval(sync, 1000);
    const sub = AppState.addEventListener('change', sync);
    return () => { clearInterval(timer); sub.remove(); };
  }, []);
  return active;
}

/** Warm fairy lights with a curved cord, visible sockets and soft halos. */
export function ChristmasLights() {
  return <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={{ height: 20, flexDirection: 'row', overflow: 'hidden' }}>
    {Array.from({ length: 12 }, (_, i) => <View key={i} style={{ flex: 1, height: 20, alignItems: 'center' }}>
      <View style={{ position: 'absolute', left: '-3%', width: '56%', top: 4, height: 1, backgroundColor: '#53604c', transform: [{ rotate: '12deg' }] }} />
      <View style={{ position: 'absolute', right: '-3%', width: '56%', top: 4, height: 1, backgroundColor: '#53604c', transform: [{ rotate: '-12deg' }] }} />
      <View style={{ position: 'absolute', top: 6, width: 3, height: 4, borderRadius: 1, backgroundColor: '#75603f' }} />
      <View style={{ position: 'absolute', top: 7, width: 14, height: 13, borderRadius: 8, backgroundColor: 'rgba(255,191,66,0.15)' }} />
      <View style={{ position: 'absolute', top: 9, width: 6, height: 8, borderRadius: 4, backgroundColor: '#ffc55e', alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 2, height: 4, borderRadius: 2, backgroundColor: '#fff6dc' }} />
      </View>
    </View>)}
  </View>;
}

/** Drawn within a reserved logo box; the brim overlaps the top of the EDU mark. */
export function ChristmasHat() {
  return <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 0, left: 2, width: 31, height: 25, transform: [{ rotate: '-12deg' }], zIndex: 5 }}>
    <View style={{ position: 'absolute', left: 5, top: 1, width: 22, height: 19, backgroundColor: '#b91c33', borderTopLeftRadius: 18, borderTopRightRadius: 18, borderColor: '#95152a', borderWidth: .7 }} />
    <View style={{ position: 'absolute', left: 8, top: 3, width: 12, height: 12, borderTopLeftRadius: 11, borderTopRightRadius: 9, backgroundColor: '#ed4353', transform: [{ rotate: '-11deg' }] }} />
    <View style={{ position: 'absolute', left: 2, bottom: 2, width: 26, height: 7, backgroundColor: '#fff', borderColor: '#d0dae4', borderWidth: .7, borderRadius: 5 }} />
    <View style={{ position: 'absolute', right: 0, top: 8, width: 9, height: 9, borderRadius: 5, backgroundColor: '#fff', borderColor: '#c9d4df', borderWidth: .7 }} />
  </View>;
}

// Smooth transparent PNG overlay, matching the burgundy banner color.
const bannerFade = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAAACCAYAAACQRtQYAAAEDUlEQVR4AQECBP37AFAQH/9QEB//UBAf/1AQH/9QEB/+UBAf/lAQH/1QEB/9UBAf/FAQH/tQEB/7UBAf+lAQH/lQEB/4UBAf9lAQH/VQEB/0UBAf81AQH/FQEB/wUBAf7lAQH+xQEB/rUBAf6VAQH+dQEB/lUBAf41AQH+FQEB/fUBAf3VAQH9tQEB/ZUBAf11AQH9RQEB/SUBAf0FAQH81QEB/LUBAfyFAQH8ZQEB/DUBAfwFAQH75QEB+7UBAfuFAQH7ZQEB+zUBAfsFAQH61QEB+qUBAfqFAQH6VQEB+iUBAfn1AQH5xQEB+ZUBAfllAQH5NQEB+QUBAfjVAQH4pQEB+HUBAfhFAQH4FQEB9+UBAfe1AQH3hQEB91UBAfclAQH29QEB9sUBAfaVAQH2ZQEB9jUBAfYFAQH11QEB9aUBAfV1AQH1VQEB9SUBAfT1AQH0xQEB9JUBAfR1AQH0RQEB9BUBAfP1AQHzxQEB85UBAfN1AQHzRQEB8yUBAfL1AQHy1QEB8rUBAfKFAQHyZQEB8kUBAfIlAQHyBQEB8eUBAfHFAQHxpQEB8YUBAfFlAQHxRQEB8TUBAfEVAQHw9QEB8OUBAfDFAQHwtQEB8KUBAfCVAQHwdQEB8GUBAfBVAQHwRQEB8EUBAfA1AQHwJQEB8CUBAfAVAQHwFQEB8AUBAfAFAQHwBQEB8AAFAQH/9QEB//UBAf/1AQH/9QEB/+UBAf/lAQH/1QEB/9UBAf/FAQH/tQEB/7UBAf+lAQH/lQEB/4UBAf9lAQH/VQEB/0UBAf81AQH/FQEB/wUBAf7lAQH+xQEB/rUBAf6VAQH+dQEB/lUBAf41AQH+FQEB/fUBAf3VAQH9tQEB/ZUBAf11AQH9RQEB/SUBAf0FAQH81QEB/LUBAfyFAQH8ZQEB/DUBAfwFAQH75QEB+7UBAfuFAQH7ZQEB+zUBAfsFAQH61QEB+qUBAfqFAQH6VQEB+iUBAfn1AQH5xQEB+ZUBAfllAQH5NQEB+QUBAfjVAQH4pQEB+HUBAfhFAQH4FQEB9+UBAfe1AQH3hQEB91UBAfclAQH29QEB9sUBAfaVAQH2ZQEB9jUBAfYFAQH11QEB9aUBAfV1AQH1VQEB9SUBAfT1AQH0xQEB9JUBAfR1AQH0RQEB9BUBAfP1AQHzxQEB85UBAfN1AQHzRQEB8yUBAfL1AQHy1QEB8rUBAfKFAQHyZQEB8kUBAfIlAQHyBQEB8eUBAfHFAQHxpQEB8YUBAfFlAQHxRQEB8TUBAfEVAQHw9QEB8OUBAfDFAQHwtQEB8KUBAfCVAQHwdQEB8GUBAfBVAQHwRQEB8EUBAfA1AQHwJQEB8CUBAfAVAQHwFQEB8AUBAfAFAQHwBQEB8ADFH+gfrC2d8AAAAASUVORK5CYII=';

export function ChristmasRevisionCard({ onPress }: { onPress: () => void }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const artWidth = size.height > 0 ? Math.min(size.height * .75, size.width * .43) : 120;
  return <Pressable
    accessibilityRole="button"
    accessibilityLabel="Merry Christmas, explore virtual labs"
    onPress={onPress}
    onLayout={({ nativeEvent: { layout } }) => setSize(previous => previous.width === layout.width && previous.height === layout.height ? previous : { width: layout.width, height: layout.height })}
    style={({ pressed }) => ({ backgroundColor: '#50101f', borderRadius: 16, minHeight: 160, overflow: 'hidden', paddingHorizontal: 16, paddingVertical: 16, justifyContent: 'center', opacity: pressed ? .9 : 1 })}
  >
    <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: artWidth, overflow: 'hidden' }}>
      <Image source={{ uri: christmasTreeImage }} resizeMode="cover" fadeDuration={0} style={{ width: '100%', height: '100%' }} />
      <Image source={{ uri: bannerFade }} resizeMode="stretch" fadeDuration={0} style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '56%', height: '100%' }} />
    </View>
    <View style={{ width: '66%', gap: 5 }}>
      <Text style={{ color: '#f6d48d', fontSize: 10, fontWeight: '700', letterSpacing: .7 }}>SEASON’S GREETINGS</Text>
      <Text style={{ color: '#fff3d9', fontSize: 25, lineHeight: 29, fontWeight: '700', fontFamily: 'serif' }}>Merry Christmas!</Text>
      <Text style={{ color: '#fff0e6', fontSize: 12, lineHeight: 17 }}>Wishing you a joyful holiday season.</Text>
      <View style={{ alignSelf: 'flex-start', backgroundColor: '#f8d58d', borderRadius: 20, minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, marginTop: 4 }}>
        <Text style={{ color: '#481b15', fontSize: 12, fontWeight: '700' }}>Explore experiments →</Text>
      </View>
    </View>
  </Pressable>;
}

/** Dashboard-only snow; pauses when the tab/app is hidden, honors reduced motion. */
export function ChristmasSnow() {
  const progress = useRef(new Animated.Value(0)).current;
  const { width, height } = useWindowDimensions();
  const [focused, setFocused] = useState(false);
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  const [reduceMotion, setReduceMotion] = useState(true);
  useFocusEffect(useCallback(() => { setFocused(true); return () => setFocused(false); }, []));
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReduceMotion(value); }).catch(() => {});
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    const app = AppState.addEventListener('change', state => setForeground(state === 'active'));
    return () => { mounted = false; motion.remove(); app.remove(); };
  }, []);
  useEffect(() => {
    if (!focused || !foreground || reduceMotion) return;
    progress.setValue(0);
    const animation = Animated.loop(Animated.timing(progress, { toValue: 1, duration: 13000, easing: Easing.linear, useNativeDriver: true, isInteraction: false }));
    animation.start();
    return () => animation.stop();
  }, [focused, foreground, reduceMotion, progress]);
  if (!focused || !foreground || reduceMotion) return null;
  return <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, overflow: 'hidden', zIndex: 2 }}>
    {Array.from({ length: 12 }, (_, i) => {
      const phase = (i + 0.5) / 12;
      const size = i % 4 === 0 ? 5 : 3;
      const y = progress.interpolate({ inputRange: [0, 1 - phase - .00001, 1 - phase, 1], outputRange: [phase * height, height + 8, -8, phase * height] });
      return <Animated.View key={i} style={{ position: 'absolute', left: ((i * 73 + 17) % 100) / 100 * Math.max(0, width - 8), top: 0, width: size, height: size, borderRadius: size / 2, backgroundColor: '#ffffff', borderWidth: .5, borderColor: '#b5d4ea', opacity: .48, transform: [{ translateY: y }] }} />;
    })}
  </View>;
}
