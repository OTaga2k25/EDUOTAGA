import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { christmasBannerAspect, christmasBannerImage } from './christmas-banner-image';
import { AccessibilityInfo, Animated, AppState, Easing, Image, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { isChristmasThemeActive } from '@eduotaga/utils';
import { Ionicons } from '@expo/vector-icons';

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

// The artwork's left edge is already faded to the card colour (#3a020a), so it sits flush with no overlay or seam.
export function ChristmasRevisionCard({ onPress }: { onPress: () => void }) {
  const [height, setHeight] = useState(0);
  return <Pressable
    accessibilityRole="button"
    accessibilityLabel="Merry Christmas, explore virtual labs"
    onPress={onPress}
    onLayout={({ nativeEvent: { layout } }) => setHeight(previous => previous === layout.height ? previous : layout.height)}
    style={({ pressed }) => ({ backgroundColor: '#3a020a', borderRadius: 16, borderWidth: 2, borderColor: '#000', minHeight: 168, overflow: 'hidden', padding: 16, justifyContent: 'center', opacity: pressed ? .9 : 1 })}
  >
    {height > 0 && <Image accessible={false} source={{ uri: christmasBannerImage }} resizeMode="cover" fadeDuration={0} style={{ position: 'absolute', top: 0, right: 0, height, width: height * christmasBannerAspect }} />}
    <View style={{ width: '60%', gap: 5 }}>
      <Text style={{ color: '#f6d48d', fontSize: 10, fontWeight: '700', letterSpacing: .7 }}>SEASON’S GREETINGS</Text>
      <Text style={{ color: '#fff3d9', fontSize: 25, lineHeight: 29, fontWeight: '700', fontFamily: 'serif' }}>Merry Christmas!</Text>
      <Text style={{ color: '#fff0e6', fontSize: 12, lineHeight: 17 }}>Wishing you a joyful holiday season.</Text>
      <View style={{ alignSelf: 'flex-start', backgroundColor: '#f8d58d', borderRadius: 20, minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, marginTop: 4 }}>
        <Text style={{ color: '#481b15', fontSize: 12, fontWeight: '700' }}>Explore experiments →</Text>
      </View>
    </View>
  </Pressable>;
}

const BUMPS = [0, 9, 17, 27, 36, 44, 53, 61, 70, 79, 87, 95];

/** Snow resting on the top edge of a search box. Parent needs no overflow clipping. */
export function ChristmasSnowCap({ inset = 14 }: { inset?: number }) {
  return <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: -6, left: inset, right: inset, height: 12, zIndex: 5 }}>
    {BUMPS.map((left, i) => <View key={left} style={{ position: 'absolute', left: `${left}%`, top: i % 2 ? 1 : 0, width: 18, height: 9, borderRadius: 6, backgroundColor: '#fff', borderWidth: .8, borderColor: '#b9c9d8' }} />)}
    <View style={{ position: 'absolute', left: 0, right: 0, top: 4, height: 6, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, backgroundColor: '#fff', borderColor: '#b9c9d8', borderWidth: .8, borderTopWidth: 0 }} />
    {[22, 58, 83].map((left, i) => <View key={left} style={{ position: 'absolute', left: `${left}%`, top: 6, width: 4, height: i === 1 ? 7 : 5, borderBottomLeftRadius: 2, borderBottomRightRadius: 2, backgroundColor: '#fff', borderColor: '#c3d2e0', borderWidth: .7, borderTopWidth: 0 }} />)}
  </View>;
}

const RED = '#d7263d';
const dot = (size: number, color: string, extra: object) => ({ position: 'absolute' as const, width: size, height: size, borderRadius: size / 2, backgroundColor: color, borderWidth: .8, borderColor: '#000', ...extra });

/** Small festive detail drawn over a home-screen subject tile (the tile must be position-relative). */
export function ChristmasSubjectAccent({ kind }: { kind: string }) {
  const common = { pointerEvents: 'none' as const, accessible: false, importantForAccessibility: 'no-hide-descendants' as const, style: { position: 'absolute' as const, top: 0, left: 0, right: 0, bottom: 0 } };
  if (kind === 'physics') {
    // A bauble hanging from the planet's ring.
    return <View {...common}>
      <View style={{ position: 'absolute', right: '20%', bottom: '30%', alignItems: 'center' }}>
        <View style={{ width: 1, height: 5, backgroundColor: '#000' }} />
        <View style={{ width: 6, height: 3, backgroundColor: '#e8b130', borderWidth: .7, borderColor: '#000', borderRadius: 1 }} />
        <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: RED, borderWidth: .8, borderColor: '#000' }}>
          <View style={{ position: 'absolute', left: 2, top: 2, width: 3, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,.85)' }} />
        </View>
      </View>
    </View>;
  }
  if (kind === 'chemistry') {
    // Snowflakes bubbling out of the flask.
    return <View {...common}>
      <Ionicons name="snow" size={12} color="#fff" style={{ position: 'absolute', top: '12%', left: '30%' }} />
      <Ionicons name="snow" size={9} color="#fff" style={{ position: 'absolute', top: '6%', left: '56%' }} />
      <Ionicons name="snow" size={8} color="#fff" style={{ position: 'absolute', top: '20%', right: '22%' }} />
    </View>;
  }
  if (kind === 'biology') {
    // Holly berries at the leaf's stem.
    return <View {...common}>
      <View style={dot(8, RED, { left: '26%', bottom: '26%' })} />
      <View style={dot(8, RED, { left: '36%', bottom: '22%' })} />
      <View style={dot(8, '#e33a4e', { left: '29%', bottom: '15%' })} />
    </View>;
  }
  if (kind === 'electronics') {
    // Fairy lights on the chip's corners.
    return <View {...common}>
      <View style={dot(7, '#ff3b4e', { left: '22%', top: '22%' })} />
      <View style={dot(7, '#ffc83d', { right: '22%', top: '22%' })} />
      <View style={dot(7, '#3ddc6b', { left: '22%', bottom: '22%' })} />
      <View style={dot(7, '#ffc83d', { right: '22%', bottom: '22%' })} />
    </View>;
  }
  return null;
}

/** Holly sprig for a search box's corner. */
export function ChristmasHolly({ side = 'left' }: { side?: 'left' | 'right' }) {
  const flip = side === 'right' ? -1 : 1;
  return <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: -11, [side]: -6, width: 28, height: 20, zIndex: 6, transform: [{ rotate: `${-12 * flip}deg` }] }}>
    <View style={{ position: 'absolute', left: 1, top: 4, width: 13, height: 7, borderRadius: 7, backgroundColor: '#2f7a3b', borderColor: '#1d4f26', borderWidth: .7, transform: [{ rotate: '25deg' }] }} />
    <View style={{ position: 'absolute', right: 1, top: 4, width: 13, height: 7, borderRadius: 7, backgroundColor: '#3b8c47', borderColor: '#1d4f26', borderWidth: .7, transform: [{ rotate: '-25deg' }] }} />
    <View style={{ position: 'absolute', left: 8.5, top: 9, width: 5.5, height: 5.5, borderRadius: 3, backgroundColor: '#d7263d', borderColor: '#8e1026', borderWidth: .5 }} />
    <View style={{ position: 'absolute', left: 14, top: 9, width: 5.5, height: 5.5, borderRadius: 3, backgroundColor: '#d7263d', borderColor: '#8e1026', borderWidth: .5 }} />
    <View style={{ position: 'absolute', left: 11.2, top: 13, width: 5.5, height: 5.5, borderRadius: 3, backgroundColor: '#e33a4e', borderColor: '#8e1026', borderWidth: .5 }} />
  </View>;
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
    {Array.from({ length: 22 }, (_, i) => {
      const phase = (i + 0.5) / 22;
      const size = i % 5 === 0 ? 6 : i % 3 === 0 ? 4 : 3;
      const y = progress.interpolate({ inputRange: [0, 1 - phase - .00001, 1 - phase, 1], outputRange: [phase * height, height + 8, -8, phase * height] });
      const left = ((i * 37 + 11) % 100) / 100 * Math.max(0, width - 14);
      if (i % 4 === 1) return <Animated.View key={i} style={{ position: 'absolute', left, top: 0, opacity: .9, transform: [{ translateY: y }] }}>
        <Ionicons name="snow" size={11 + (i % 3) * 3} color="#fff" style={{ textShadowColor: 'rgba(90,120,160,.45)', textShadowRadius: 1.5, textShadowOffset: { width: 0, height: 0 } }} />
      </Animated.View>;
      return <Animated.View key={i} style={{ position: 'absolute', left, top: 0, width: size + 1, height: size + 1, borderRadius: (size + 1) / 2, backgroundColor: '#ffffff', borderWidth: .6, borderColor: 'rgba(150,175,205,.45)', opacity: .95, shadowColor: '#fff', shadowOpacity: .9, shadowRadius: 2, shadowOffset: { width: 0, height: 0 }, transform: [{ translateY: y }] }} />;
    })}
  </View>;
}
