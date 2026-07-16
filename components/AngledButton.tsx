import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';
import Svg, { Polygon } from 'react-native-svg';
import { colors, fonts } from '../theme';
import { hexPoints } from '../utils/angledShape';
import { useNeonFlicker } from '../hooks/useNeonFlicker';

type Props = {
  label: string;
  icon?: string;
  variant?: 'solid' | 'outline';
  cut?: number;
  glow?: number;
  onPress?: () => void;
};

// Same bottom-left / top-right chamfered pill used across the site's CTAs,
// with an optional outline variant for secondary actions. When it has a
// glow, hovering triggers a broken-neon power-on flicker that settles into
// a brighter halo, and cuts back out on hover-out.
export default function AngledButton({
  label,
  icon,
  variant = 'solid',
  cut = 9,
  glow = 8,
  onPress,
}: Props) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const { w, h } = size;
  const color = variant === 'solid' ? colors.pink : colors.accent;
  const { lit, hoverHandlers } = useNeonFlicker();
  const hoverGlow = glow + 18;
  const hasMeasured = Number.isFinite(w) && w > 0 && Number.isFinite(h) && h > 0;

  const hoverScale = lit.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.06] });

  return (
    <Pressable style={styles.btn} onPress={onPress} {...hoverHandlers}>
      <View
        style={StyleSheet.absoluteFill}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setSize({ w: width, h: height });
        }}
      />

      {hasMeasured && glow > 0 && (
        <Animated.View
          style={[
            styles.noPointerEvents,
            {
              position: 'absolute',
              top: -hoverGlow,
              left: -hoverGlow,
              right: -hoverGlow,
              bottom: -hoverGlow,
              opacity: lit,
              transform: [{ scale: hoverScale }],
            },
          ]}
        >
          <Svg
            width={w + hoverGlow * 2}
            height={h + hoverGlow * 2}
            viewBox={`${-hoverGlow} ${-hoverGlow} ${w + hoverGlow * 2} ${h + hoverGlow * 2}`}
          >
            <Polygon points={hexPoints(w, h, cut, hoverGlow)} fill={color} fillOpacity={0.18} />
            <Polygon
              points={hexPoints(w, h, cut, hoverGlow * 0.5)}
              fill={color}
              fillOpacity={0.32}
            />
          </Svg>
        </Animated.View>
      )}

      {hasMeasured && (
        <View
          style={[
            styles.noPointerEvents,
            { position: 'absolute', top: -glow, left: -glow, right: -glow, bottom: -glow },
          ]}
        >
          <Svg
            width={w + glow * 2}
            height={h + glow * 2}
            viewBox={`${-glow} ${-glow} ${w + glow * 2} ${h + glow * 2}`}
          >
            {variant === 'solid' && (
              <>
                <Polygon points={hexPoints(w, h, cut, glow)} fill={color} fillOpacity={0.14} />
                <Polygon
                  points={hexPoints(w, h, cut, glow * 0.55)}
                  fill={color}
                  fillOpacity={0.28}
                />
                <Polygon points={hexPoints(w, h, cut, 0)} fill={color} />
              </>
            )}
            {variant === 'outline' && (
              <Polygon
                points={hexPoints(w, h, cut, 0)}
                fill="rgba(41, 224, 255, 0.06)"
                stroke={"transparent"}
                strokeWidth={1.5}
              />
            )}
          </Svg>
        </View>
      )}
      <View style={styles.content}>
        {icon ? <Text style={[styles.icon, { color: variant === 'solid' ? '#fff' : color }]}>{icon}</Text> : null}
        <Text style={[styles.label, { color: variant === 'solid' ? '#fff' : color }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    position: 'relative',
    minHeight: 46,
    paddingVertical: 14,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noPointerEvents: {
    pointerEvents: 'none',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  icon: {
    fontSize: 11,
  },
  label: {
    fontFamily: fonts.heading,
    fontSize: 13,
    letterSpacing: 1.2,
  },
});
