import { useEffect, useState } from 'react';
import { AppState, Pressable, Text, View } from 'react-native';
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
    {Array.from({ length: 14 }, (_, i) => <View key={i} style={{ marginTop: 1, width: 5, height: 7, borderRadius: 4, backgroundColor: ['#ef4444', '#22c55e', '#fbbf24', '#60a5fa'][i % 4] }} />)}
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
  return <Pressable accessibilityRole="button" accessibilityLabel="Christmas exam revision, explore virtual labs" onPress={onPress} style={({ pressed }) => ({ backgroundColor: '#092540', borderColor: '#173a56', borderWidth: 2, borderRadius: 18, minHeight: 205, overflow: 'hidden', padding: 16, paddingTop: 20, opacity: pressed ? .88 : 1 })}>
    <ChristmasLights />
    <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 12, left: 0, right: 0, bottom: 0 }}>
      {Array.from({ length: 30 }, (_, i) => <View key={i} style={{ position: 'absolute', left: `${(i * 29 + 7) % 100}%`, top: `${(i * 37 + 3) % 92}%`, width: i % 3 === 0 ? 3 : 2, height: i % 3 === 0 ? 3 : 2, borderRadius: 3, backgroundColor: '#fff', opacity: .35 }} />)}
      <View style={{ position: 'absolute', right: 2, bottom: 10, width: '35%', alignItems: 'center', justifyContent: 'flex-end' }}>
        <Text style={{ fontSize: 20, color: '#fde68a' }}>✦</Text>
        <Text style={{ fontSize: 52 }}>🎄</Text>
        <Text style={{ fontSize: 45, marginTop: -8 }}>🎅</Text>
        <Text style={{ fontSize: 24, marginTop: -8 }}>🎁 🎁</Text>
      </View>
      <View style={{ position: 'absolute', left: -4, right: -4, bottom: -9, height: 16, borderRadius: 18, backgroundColor: '#e0f2fe' }} />
    </View>
    <View style={{ width: '68%', gap: 8 }}>
      <Text style={{ color: '#fde68a', fontSize: 10, fontWeight: '900', letterSpacing: .7 }}>MERRY CHRISTMAS · EXAM PREP</Text>
      <Text style={{ color: '#fff', fontSize: 24, lineHeight: 29, fontWeight: '900' }}>Christmas Exam Revision</Text>
      <Text style={{ color: '#e2e8f0', fontSize: 13, lineHeight: 18 }}>Plus One &amp; Plus Two science. Practise physics, chemistry and biology virtual labs.</Text>
      <View style={{ alignSelf: 'flex-start', backgroundColor: '#b91c2c', borderRadius: 9, minHeight: 44, justifyContent: 'center', paddingHorizontal: 10, marginBottom: 5 }}>
        <Text style={{ color: '#fff', fontSize: 12, fontWeight: '900' }}>Explore revision labs →</Text>
      </View>
    </View>
  </Pressable>;
}
