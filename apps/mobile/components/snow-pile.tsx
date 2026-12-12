import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, AppState, Easing, PanResponder, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { useChristmasTheme } from './christmas-theme';

const COLS = 18;          // columns the drift is made of
const MAX = 18;           // tallest drift, px
const FULL_SECONDS = 45;  // time for an untouched drift to fill up
const START = 0.7;        // drifts start part-filled so people notice them
const OUTLINE = '#7f98b3';

type Puff = { id: number; x: number; y: number; dir: number };
let puffId = 0;

const LIFT = 20; // space reserved above the card for the drift (keeps touches inside the frame on Android)
const SINK = 3;  // px the drift overlaps the card's top border

/**
 * Wraps a card. During the Christmas window snow slowly piles up on the card's top edge and
 * a sideways finger drag brushes it off; outside the window it is a plain View.
 */
export function SnowPile({ children, inset = 10, style }: { children: ReactNode; inset?: number; style?: StyleProp<ViewStyle> }) {
  const festive = useChristmasTheme();
  return <View style={[style, festive && { paddingTop: LIFT }]}>
    {children}
    {festive && <SnowPileLayer inset={inset} />}
  </View>;
}

function SnowPileLayer({ inset }: { inset: number }) {
  const [width, setWidth] = useState(0);
  const [, setTick] = useState(0);
  const [puffs, setPuffs] = useState<Puff[]>([]);
  const redraw = () => setTick((t) => t + 1);

  // A fixed lumpy profile under the overall mound shape, different for every drift.
  const caps = useMemo(() => {
    const lumps = Array.from({ length: COLS }, () => Math.random());
    return lumps.map((v, i) => MAX * Math.pow(Math.sin(Math.PI * (i + .5) / COLS), .45) * (.55 + .45 * (lumps[Math.max(0, i - 1)] + v * 2 + lumps[Math.min(COLS - 1, i + 1)]) / 4));
  }, []);
  const heights = useRef<number[]>(caps.map((c) => c * START * (.6 + Math.random() * .8)));
  const brushing = useRef(false);
  const widthRef = useRef(0);
  const lastX = useRef(0);

  useEffect(() => {
    const rate = MAX / (FULL_SECONDS * 1.25); // per 800ms tick
    const timer = setInterval(() => {
      if (brushing.current || AppState.currentState !== 'active') return;
      let changed = false;
      heights.current = heights.current.map((h, i) => {
        if (h >= caps[i]) return h;
        changed = true;
        return Math.min(caps[i], h + rate * (caps[i] / MAX) * (.3 + Math.random() * 1.4));
      });
      if (changed) redraw();
    }, 800);
    return () => clearInterval(timer);
  }, [caps]);

  const brush = (x: number) => {
    const w = widthRef.current;
    if (!w) return;
    const col = x / w * (COLS - 1);
    const dir = Math.sign(x - lastX.current) || 1;
    lastX.current = x;
    const radius = 2.2, step = w / COLS;
    const fresh: Puff[] = [];
    heights.current = heights.current.map((h, i) => {
      const d = Math.abs(i - col);
      if (d >= radius) return h;
      const next = h * (.2 + .8 * (d / radius) * (d / radius));
      if (h - next > 1.5) fresh.push({ id: puffId++, x: i * step + step / 2, y: h, dir });
      return next;
    });
    if (fresh.length) setPuffs((p) => [...p, ...fresh].slice(-14));
    redraw();
  };

  const total = heights.current.reduce((a, b) => a + b, 0);
  const hasSnow = total > COLS * .6;
  const hasSnowRef = useRef(hasSnow);
  hasSnowRef.current = hasSnow;

  const responder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => hasSnowRef.current,
    onMoveShouldSetPanResponder: (_, g) => hasSnowRef.current && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => { brushing.current = true; lastX.current = e.nativeEvent.locationX; brush(e.nativeEvent.locationX); },
    onPanResponderMove: (e) => brush(e.nativeEvent.locationX),
    onPanResponderRelease: () => { brushing.current = false; },
    onPanResponderTerminate: () => { brushing.current = false; },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), []);

  const onLayout = (e: LayoutChangeEvent) => {
    widthRef.current = e.nativeEvent.layout.width;
    setWidth(e.nativeEvent.layout.width);
  };

  const step = width / COLS;
  const colW = step * 1.9; // columns overlap so the drift reads as one mound
  const columns = heights.current.map((h, i) => ({ left: i * step + step / 2 - colW / 2, h }));

  return <View
    {...responder.panHandlers}
    onLayout={onLayout}
    pointerEvents={hasSnow ? 'auto' : 'none'}
    accessible={false}
    importantForAccessibility="no-hide-descendants"
    style={{ position: 'absolute', left: inset, right: inset, top: 0, height: LIFT + SINK, zIndex: 10, elevation: 12 }}
  >
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: 0 }}>
      {/* outline layer, then the snow on top, so only the outer edge shows */}
      {width > 0 && columns.map((c, i) => c.h > .4 && <View key={'o' + i} style={{ position: 'absolute', bottom: 0, left: c.left - 1.2, width: colW + 2.4, height: c.h + 1.6, borderTopLeftRadius: colW, borderTopRightRadius: colW, backgroundColor: OUTLINE }} />)}
      {width > 0 && columns.map((c, i) => c.h > .4 && <View key={'s' + i} style={{ position: 'absolute', bottom: 0, left: c.left, width: colW, height: c.h, borderTopLeftRadius: colW, borderTopRightRadius: colW, backgroundColor: '#fff' }} />)}
      {puffs.map((p) => <PuffFlake key={p.id} puff={p} onDone={() => setPuffs((all) => all.filter((x) => x.id !== p.id))} />)}
    </View>
  </View>;
}

function PuffFlake({ puff, onDone }: { puff: Puff; onDone: () => void }) {
  const t = useRef(new Animated.Value(0)).current;
  const spread = useRef(10 + Math.random() * 18).current;
  const size = useRef(3 + Math.random() * 3).current;
  useEffect(() => {
    Animated.timing(t, { toValue: 1, duration: 650, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(onDone);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <Animated.View style={{
    position: 'absolute', left: puff.x, bottom: puff.y, width: size, height: size, borderRadius: size / 2,
    backgroundColor: '#fff', borderWidth: .6, borderColor: OUTLINE,
    opacity: t.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
    transform: [
      { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, puff.dir * spread] }) },
      { translateY: t.interpolate({ inputRange: [0, .45, 1], outputRange: [0, -14, 4] }) },
    ],
  }} />;
}
