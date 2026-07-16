import { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, StyleProp, View, ViewStyle } from 'react-native';
import { useScrollTick } from '../contexts/ScrollTick';

type Direction = 'up' | 'down' | 'left' | 'right' | 'none';

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  direction?: Direction;
  distance?: number;
  duration?: number;
  delay?: number;
  scaleFrom?: number;
  threshold?: number;
};

// react-bits' "FadeContent"/"AnimatedContent" reimagined for React Native:
// fades (and optionally rises/scales) a block in the first time it scrolls
// into view. Same measureInWindow-on-tick visibility check as ScrollFloat,
// since RN has no IntersectionObserver — works on any block, not just text,
// so it's what wires up card grids, footer columns, etc.
export default function FadeContent({
  children,
  style,
  direction = 'up',
  distance = 24,
  duration = 620,
  delay = 0,
  scaleFrom = 1,
  threshold = 0.9,
}: Props) {
  const ref = useRef<View>(null);
  const tick = useScrollTick();
  const [revealed, setRevealed] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (revealed) return;
    const node = ref.current;
    if (!node) return;
    node.measureInWindow((_x: number, y: number, _w: number, h: number) => {
      const winH = Dimensions.get('window').height;
      if (y < winH * threshold && y + h > -h) {
        setRevealed(true);
      }
    });
  }, [tick, revealed, threshold]);

  useEffect(() => {
    if (!revealed) return;
    Animated.timing(anim, {
      toValue: 1,
      duration,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [revealed, anim, duration, delay]);

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [
      direction === 'left' ? distance : direction === 'right' ? -distance : 0,
      0,
    ],
  });
  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [
      direction === 'up' ? distance : direction === 'down' ? -distance : 0,
      0,
    ],
  });
  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [scaleFrom, 1] });

  return (
    <Animated.View
      ref={ref}
      style={[style, { opacity: anim, transform: [{ translateX }, { translateY }, { scale }] }]}
    >
      {children}
    </Animated.View>
  );
}
