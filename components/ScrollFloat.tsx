import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  StyleProp,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useScrollTick } from '../contexts/ScrollTick';

type Props = {
  text: string;
  style?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  delayStep?: number;
  distance?: number;
  wordStyle?: (word: string, index: number) => StyleProp<TextStyle> | undefined;
};

// react-bits' "ScrollFloat" reimagined for React Native: splits the text
// into words and floats/fades each one in, staggered, the first time the
// block scrolls into view. There's no IntersectionObserver in RN, so
// visibility is re-checked with measureInWindow whenever the page scrolls
// (see contexts/ScrollTick) instead.
export default function ScrollFloat({
  text,
  style,
  containerStyle,
  delayStep = 45,
  distance = 22,
  wordStyle,
}: Props) {
  const ref = useRef<View>(null);
  const tick = useScrollTick();
  const [revealed, setRevealed] = useState(false);
  const words = text.split(' ');
  const anims = useRef(words.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    if (revealed) return;
    const node = ref.current;
    if (!node) return;
    node.measureInWindow((_x, y, _w, h) => {
      const winH = Dimensions.get('window').height;
      if (y < winH * 0.9 && y + h > -h) {
        setRevealed(true);
      }
    });
  }, [tick, revealed]);

  useEffect(() => {
    if (!revealed) return;
    Animated.stagger(
      delayStep,
      anims.map((a) =>
        Animated.timing(a, {
          toValue: 1,
          duration: 560,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        })
      )
    ).start();
  }, [revealed, anims, delayStep]);

  return (
    <View ref={ref} style={[{ flexDirection: 'row', flexWrap: 'wrap' }, containerStyle]}>
      {words.map((word, i) => {
        const translateY = anims[i].interpolate({
          inputRange: [0, 1],
          outputRange: [distance, 0],
        });
        return (
          <Animated.Text
            key={i}
            style={[
              style,
              wordStyle?.(word, i),
              { opacity: anims[i], transform: [{ translateY }], marginRight: 8 },
            ]}
          >
            {word}
          </Animated.Text>
        );
      })}
    </View>
  );
}
