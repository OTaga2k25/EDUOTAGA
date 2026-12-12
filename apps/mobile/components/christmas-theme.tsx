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

export function ChristmasLights() {
  return <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 10, borderTopWidth: 1, borderTopColor: '#3a7958', flexDirection: 'row', justifyContent: 'space-around' }}>
    {Array.from({ length: 14 }, (_, i) => <View key={i} style={{ marginTop: 1, width: 5, height: 7, borderRadius: 4, backgroundColor: '#ffda84', shadowColor: '#ffd36b', shadowOpacity: .8, shadowRadius: 4, elevation: 2 }} />)}
  </View>;
}

export function ChristmasHat() {
  return <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: -4, left: -8, width: 31, height: 23, transform: [{ rotate: '-17deg' }], zIndex: 2 }}>
    <View style={{ position: 'absolute', left: 3, top: 1, width: 21, height: 17, backgroundColor: '#dc2626', borderTopLeftRadius: 18, borderTopRightRadius: 18 }} />
    <View style={{ position: 'absolute', left: 1, bottom: 2, width: 25, height: 6, backgroundColor: '#fff', borderColor: '#dbe4eb', borderWidth: 1, borderRadius: 4 }} />
    <View style={{ position: 'absolute', right: 0, top: 7, width: 8, height: 8, borderRadius: 5, backgroundColor: '#fff', borderColor: '#dbe4eb', borderWidth: 1 }} />
  </View>;
}

export function ChristmasRevisionCard({ onPress }: { onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel="Merry Christmas, explore virtual labs" onPress={onPress} style={({ pressed }) => ({ backgroundColor: '#94172d', borderColor: '#d2a25b', borderWidth: 2, borderRadius: 18, minHeight: 214, overflow: 'hidden', padding: 16, paddingTop: 20, opacity: pressed ? .88 : 1 })}>
    <ChristmasLights />
    <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 12, left: 0, right: 0, bottom: 0 }}>
      {Array.from({ length: 30 }, (_, i) => <View key={i} style={{ position: 'absolute', left: `${(i * 29 + 7) % 100}%`, top: `${(i * 37 + 3) % 92}%`, width: i % 3 === 0 ? 3 : 2, height: i % 3 === 0 ? 3 : 2, borderRadius: 3, backgroundColor: '#fff', opacity: .35 }} />)}
      <Image source={{ uri: christmasTreeImage }} resizeMode="contain" style={{ position: 'absolute', right: -9, bottom: 2, width: '47%', height: '94%' }} />
      <View style={{ position: 'absolute', left: -4, right: -4, bottom: -9, height: 16, borderRadius: 18, backgroundColor: '#e0f2fe' }} />
    </View>
    <View style={{ width: '64%', gap: 8 }}>
      <Text style={{ color: '#fde68a', fontSize: 10, fontWeight: '900', letterSpacing: .7 }}>SEASON’S GREETINGS</Text>
      <Text style={{ color: '#fff', fontSize: 27, lineHeight: 31, fontWeight: '900', fontFamily: 'serif' }}>Merry Christmas!</Text>
      <Text style={{ color: '#fff0db', fontSize: 13, lineHeight: 18 }}>Celebrate the season and discover something new in our virtual labs.</Text>
      <View style={{ alignSelf: 'flex-start', backgroundColor: '#f7ce80', borderRadius: 20, minHeight: 44, justifyContent: 'center', paddingHorizontal: 10, marginBottom: 5 }}>
        <Text style={{ color: '#3b1a15', fontSize: 12, fontWeight: '900' }}>Explore experiments →</Text>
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
    {Array.from({ length: 18 }, (_, i) => {
      const phase = (i + 0.5) / 18;
      const size = i % 4 === 0 ? 5 : 3;
      const y = progress.interpolate({ inputRange: [0, 1 - phase - .00001, 1 - phase, 1], outputRange: [phase * height, height + 8, -8, phase * height] });
      return <Animated.View key={i} style={{ position: 'absolute', left: ((i * 73 + 17) % 100) / 100 * Math.max(0, width - 8), top: 0, width: size, height: size, borderRadius: size / 2, backgroundColor: '#ffffff', borderWidth: .5, borderColor: '#b5d4ea', opacity: .72, transform: [{ translateY: y }] }} />;
    })}
  </View>;
}
