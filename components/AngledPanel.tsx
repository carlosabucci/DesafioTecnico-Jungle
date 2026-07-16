import { ReactNode, useState } from 'react';
import { Animated, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Line, Polygon } from 'react-native-svg';
import { colors } from '../theme';

const AnimatedPolygon = Animated.createAnimatedComponent(Polygon);

type Props = {
  color: string;
  cut?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
  /** Optional hover/focus tint, clipped to the same cut-corner shape as the panel. */
  glowColor?: string;
  glowOpacity?: Animated.AnimatedInterpolation<number> | number;
};

export default function AngledPanel({ color, cut = 40, style, children, glowColor, glowOpacity }: Props) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const { w, h } = size;

  return (
    <View
      style={[styles.wrap, style]}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setSize({ w: width, h: height });
      }}
    >
      {Number.isFinite(w) && w > 0 && Number.isFinite(h) && h > 0 && (
        <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={StyleSheet.absoluteFill}>
          <Polygon points={`0,0 ${w},0 ${w},${h} ${cut},${h} 0,${h - cut}`} fill={color ?? "transparent"}/>
          {glowColor && (
            <AnimatedPolygon
              points={`0,0 ${w},0 ${w},${h} ${cut},${h} 0,${h - cut}`}
              fill={glowColor}
              fillOpacity={glowOpacity ?? 0}
            />
          )}
          <Line
            x1={0}
            y1={h - cut}
            x2={cut}
            y2={h}
            stroke={colors.accent}
            strokeWidth={2}
            strokeOpacity={0.7}
          />
        </Svg>
      )}
      <View>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
  },
});
