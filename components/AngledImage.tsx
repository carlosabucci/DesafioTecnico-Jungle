import { useId, useState } from 'react';
import { Animated, StyleProp, View, ViewStyle } from 'react-native';
import Svg, { ClipPath, Defs, Image as SvgImage, Line, Polygon, Rect } from 'react-native-svg';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

type Props = {
  source: number;
  cut?: number;
  style?: StyleProp<ViewStyle>;
  /** Optional hover/focus tint, clipped to the same cut-corner shape as the image. */
  glowColor?: string;
  glowOpacity?: Animated.AnimatedInterpolation<number> | number;
};

export default function AngledImage({ source, cut = 28, style, glowColor, glowOpacity }: Props) {
  const clipId = `angled-image-${useId()}`;
  const [size, setSize] = useState({ w: 0, h: 0 });
  const { w, h } = size;

  return (
    <View
      style={style}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setSize({ w: width, h: height });
      }}
    >
      {Number.isFinite(w) && w > 0 && Number.isFinite(h) && h > 0 && (
        <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
          <Defs>
            <ClipPath id={clipId}>
              <Polygon points={`0,0 ${w - cut},0 ${w},${cut} ${w},${h} 0,${h}`} />
            </ClipPath>
          </Defs>
          <SvgImage
            href={source}
            width={w}
            height={h}
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${clipId})`}
          />
          {glowColor && (
            <AnimatedRect
              x={0}
              y={0}
              width={w}
              height={h}
              fill={glowColor}
              fillOpacity={glowOpacity ?? 0}
              clipPath={`url(#${clipId})`}
            />
          )}
          <Line
            x1={w - cut}
            y1={0}
            x2={w}
            y2={cut}
            stroke={"transparent"}
            strokeWidth={2}
            strokeOpacity={0.7}
          />
        </Svg>
      )}
    </View>
  );
}
