import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, StyleProp, Text, TextStyle, View } from 'react-native';
import { useScrollTick } from '../contexts/ScrollTick';

type Props = {
  to: number;
  from?: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  style?: StyleProp<TextStyle>;
  /** Skip the scroll-visibility gate and count up as soon as it mounts —
   *  for stats that are already on-screen at load (e.g. above the fold). */
  startOnMount?: boolean;
};

// react-bits' "CountUp" reimagined for React Native: counts from `from` to
// `to` the first time it scrolls into view. RN's Animated.Text can't format
// numbers on its own, so an Animated.Value listener drives plain state
// instead, same visibility check as ScrollFloat/FadeContent.
export default function CountUp({
  to,
  from = 0,
  duration = 1400,
  decimals = 0,
  prefix = '',
  suffix = '',
  style,
  startOnMount = false,
}: Props) {
  const ref = useRef<View>(null);
  const tick = useScrollTick();
  const [revealed, setRevealed] = useState(startOnMount);
  const [display, setDisplay] = useState(from);
  const anim = useRef(new Animated.Value(from)).current;

  useEffect(() => {
    if (startOnMount || revealed) return;
    const node = ref.current;
    if (!node) return;
    node.measureInWindow((_x, y, _w, h) => {
      const winH = Dimensions.get('window').height;
      if (y < winH * 0.9 && y + h > -h) {
        setRevealed(true);
      }
    });
  }, [tick, revealed, startOnMount]);

  useEffect(() => {
    if (!revealed) return;
    const id = anim.addListener(({ value }) => setDisplay(value));
    Animated.timing(anim, {
      toValue: to,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
    return () => anim.removeListener(id);
  }, [revealed, anim, to, duration]);

  return (
    <View ref={ref}>
      <Text style={style}>
        {prefix}
        {display.toFixed(decimals)}
        {suffix}
      </Text>
    </View>
  );
}
