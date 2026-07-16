import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { colors } from '../theme';

type Line = { text: string; color: string };

type Props = {
  lines: Line[];
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  style?: StyleProp<ViewStyle>;
};

export default function GlitchTitle({ lines, fontFamily, fontSize, lineHeight, style }: Props) {
  const [active, setActive] = useState(false);
  const glitch = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let glitchLoop: Animated.CompositeAnimation | undefined;

    if (active) {
      glitch.setValue(0);
      glitchLoop = Animated.loop(
        Animated.timing(glitch, {
          toValue: 1,
          duration: 460,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      glitchLoop.start();
    } else {
      Animated.timing(glitch, {
        toValue: 0,
        duration: 140,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start();
    }

    return () => {
      glitchLoop?.stop();
    };
  }, [active, glitch]);

  const jitterX = glitch.interpolate({
    inputRange: [0, 0.08, 0.16, 0.24, 0.32, 0.4, 0.48, 0.56, 0.64, 0.72, 0.8, 0.88, 1],
    outputRange: [0, -3, 2, -5, 3, 4, -2, 3, -4, 2, -1, 2, 0],
  });
  const jitterY = glitch.interpolate({
    inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
    outputRange: [0, 1, -1.5, 1, -0.5, 0],
  });
  const flicker = glitch.interpolate({
    inputRange: [0, 0.1, 0.2, 0.3, 0.45, 0.5, 0.65, 0.8, 0.9, 1],
    outputRange: [1, 0.7, 1, 0.88, 0.5, 1, 0.82, 1, 0.65, 1],
  });
  const warp = glitch.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [1, 1.018, 0.985, 1.02, 1],
  });
  const ghostX = glitch.interpolate({
    inputRange: [0, 0.3, 0.55, 0.75, 1],
    outputRange: [0, 7, -6, 5, 0],
  });
  const ghostOpacity = glitch.interpolate({
    inputRange: [0, 0.2, 0.3, 0.5, 0.6, 0.8, 1],
    outputRange: [0, 0.3, 0, 0.22, 0, 0.28, 0],
  });

  const renderLines = (color?: string) =>
    lines.map((l, i) => (
      <Text key={i} style={{ color: color ?? l.color }}>
        {l.text}
        {i < lines.length - 1 ? '\n' : ''}
      </Text>
    ));

  return (
    <Pressable
      onHoverIn={() => setActive(true)}
      onHoverOut={() => setActive(false)}
      onPressIn={() => setActive(true)}
      onPressOut={() => setActive(false)}
      style={[styles.wrap, style]}
    >
      <Animated.Text
        style={[
          {
            fontFamily,
            fontSize,
            lineHeight,
            transform: [{ translateX: jitterX }, { translateY: jitterY }, { scaleY: warp }],
            opacity: flicker,
          },
        ]}
      >
        {renderLines()}
      </Animated.Text>

      <Animated.Text
        style={[
          styles.ghost,
          {
            fontFamily,
            fontSize,
            lineHeight,
            opacity: ghostOpacity,
            transform: [{ translateX: ghostX }],
          },
        ]}
      >
        {renderLines(colors.white)}
      </Animated.Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
    alignSelf: 'flex-start',
    overflow: 'hidden',
  },
  ghost: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
