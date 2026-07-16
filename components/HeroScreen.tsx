import { useEffect, useRef, useState } from 'react';
import {
  AppState,
  Animated,
  Easing,
  Image,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Polygon } from 'react-native-svg';
import { useVideoPlayer, VideoView } from 'expo-video';
import { colors, fonts } from '../theme';
import { scale } from '../utils/responsive';
import { hexPoints } from '../utils/angledShape';
import { useNeonFlicker } from '../hooks/useNeonFlicker';
import CountUp from './CountUp';
import GlitchTitle from './GlitchTitle';
import TrailerModal, { TrailerModalHandle } from './TrailerModal';

const VIDEO_SOURCE = require('../assets/media/hero_boomerang2_pingpong.mp4');
const GRAIN_SOURCE = require('../assets/media/grain.png');
const VIGNETTE_SOURCE = require('../assets/media/vignette.png');

function AngledPinkBg({ cut, glow, lit }: { cut: number; glow: number; lit: Animated.Value }) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const { w, h } = size;
  const hoverGlow = glow + 18;
  const hasMeasured = Number.isFinite(w) && w > 0 && Number.isFinite(h) && h > 0;
  const hoverScale = lit.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.06] });

  return (
    <>
      <View
        style={[StyleSheet.absoluteFill, styles.noPointerEvents]}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setSize({ w: width, h: height });
        }}
      />
      {hasMeasured && (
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
            <Polygon points={hexPoints(w, h, cut, hoverGlow)} fill={colors.pink} fillOpacity={0.18} />
            <Polygon
              points={hexPoints(w, h, cut, hoverGlow * 0.5)}
              fill={colors.pink}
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
            <Polygon points={hexPoints(w, h, cut, glow)} fill={colors.pink} fillOpacity={0.14} />
            <Polygon
              points={hexPoints(w, h, cut, glow * 0.55)}
              fill={colors.pink}
              fillOpacity={0.28}
            />
            <Polygon points={hexPoints(w, h, cut, 0)} fill={colors.pink} />
          </Svg>
        </View>
      )}
    </>
  );
}

export default function HeroScreen() {
  const { width, height } = useWindowDimensions();
  const isCompact = width < 480;

  const titleSize = scale(width, 0.15, 40, 108);
  const descSize = scale(width, 0.036, 13, 18);
  const descMaxWidth = scale(width, 0.4, 300, 580);
  const horizontalPadding = scale(width, 0.055, 18, 64);
  const contentMaxWidth = Math.min(720, width * 0.92);
  const headerSpacerHeight = scale(width, 0.08, 62, 88);
  const scoreFontSize = scale(width, 0.012, 8, 11);

  const [trailerOpen, setTrailerOpen] = useState(false);
  const trailerModalRef = useRef<TrailerModalHandle>(null);

  const heroPlayFlicker = useNeonFlicker();
  const trailerHover = useRef(new Animated.Value(0)).current;

  const animateTrailerHover = (toValue: number) => {
    trailerHover.stopAnimation();
    Animated.timing(trailerHover, {
      toValue,
      duration: toValue ? 180 : 240,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  };

  const trailerHoverColor = trailerHover.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.white, colors.yellow],
  });
  const trailerHoverBg = trailerHover.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255,233,74,0)', 'rgba(255,233,74,0.12)'],
  });
  const trailerHoverScale = trailerHover.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.07],
  });
  const trailerArrowShift = trailerHover.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 2],
  });
  const trailerTextGlow = trailerHover.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 8],
  });

  const openTrailer = () => {
    trailerModalRef.current?.play();
    setTrailerOpen(true);
  };

  const player = useVideoPlayer(VIDEO_SOURCE, (p) => {
    p.loop = true;
    p.muted = true;
    p.staysActiveInBackground = true;
    p.play();
  });

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && !player.playing) {
        player.play();
      }
    });
    return () => sub.remove();
  }, [player]);

  const dotAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(dotAnim, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(dotAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [dotAnim]);

  const dotTranslate = dotAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 26],
  });
  const dotOpacity = dotAnim.interpolate({
    inputRange: [0, 0.15, 0.85, 1],
    outputRange: [0, 1, 1, 0],
  });

  return (
    <View style={[styles.root, { height }]}>
      <VideoView
        style={[StyleSheet.absoluteFill, styles.video, styles.noPointerEvents]}
        player={player}
        contentFit="cover"
        nativeControls={false}
      />

      {/* video filter: tames the source's low bitrate blockiness and unifies the grade */}
      <View style={[StyleSheet.absoluteFill, styles.videoTint, styles.noPointerEvents]} />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image
          source={GRAIN_SOURCE}
          resizeMode="repeat"
          style={[StyleSheet.absoluteFill, styles.grain]}
        />
      </View>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image
          source={VIGNETTE_SOURCE}
          resizeMode="stretch"
          style={[StyleSheet.absoluteFill, styles.vignette]}
        />
      </View>

      <LinearGradient
        colors={[
          'rgba(5,1,2,0.85)',
          'rgba(5,1,2,0)',
          'rgba(5,1,2,0)',
          'rgba(10,4,5,0.12)',
          'rgba(10,4,5,0.56)',
          colors.bg,
        ]}
        locations={[0, 0.22, 0.84, 0.9, 0.97, 1]}
        style={[StyleSheet.absoluteFill, styles.noPointerEvents]}
      />
      <LinearGradient
        colors={['rgba(6,2,3,0.6)', 'rgba(6,2,3,0)']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={[StyleSheet.absoluteFill, styles.noPointerEvents]}
      />

      <SafeAreaView style={styles.safe}>
        <View style={{ height: headerSpacerHeight }} />

        <View
          style={[
            styles.content,
            { paddingHorizontal: horizontalPadding, maxWidth: contentMaxWidth },
          ]}
        >
          <View style={styles.eyebrowRow}>
            <View style={styles.eyebrowRule} />
            <Text style={styles.eyebrow}>
              {'OPEN WORLD CYBERPUNK RPG \u00B7 2026'}
            </Text>
          </View>

          <GlitchTitle
            style={styles.title}
            fontFamily={fonts.heading}
            fontSize={titleSize}
            lineHeight={titleSize * 0.98}
            lines={[
              { text: 'NO LAWS.', color: colors.white },
              { text: 'NO LIMITS.', color: colors.accent },
            ]}
          />

          <Text
            style={[
              styles.desc,
              { fontSize: descSize, lineHeight: descSize * 1.55, maxWidth: descMaxWidth },
            ]}
          >
            12 districs. Infinite factions. One city that never sleeps - and never forgives. Your choices reshape everything.
          </Text>

          <View style={[styles.actions, isCompact && styles.actionsStacked]}>
            <Pressable style={[styles.btn, styles.btnPink]} {...heroPlayFlicker.hoverHandlers}>
              <AngledPinkBg cut={10} glow={1} lit={heroPlayFlicker.lit} />
              <Text style={styles.btnArrow}>{'\u25B6'}</Text>
              <Text style={styles.btnPinkText}>PLAY FREE NOW</Text>
            </Pressable>

            <Pressable
              style={styles.btnGhost}
              onPress={openTrailer}
              onHoverIn={() => animateTrailerHover(1)}
              onHoverOut={() => animateTrailerHover(0)}
              onFocus={() => animateTrailerHover(1)}
              onBlur={() => animateTrailerHover(0)}
              accessibilityRole="button"
              accessibilityLabel="Watch the trailer"
            >
              <Animated.View
                style={[
                  styles.playCircle,
                  {
                    backgroundColor: trailerHoverBg,
                    borderColor: trailerHoverColor,
                    transform: [{ scale: trailerHoverScale }],
                  },
                ]}
              >
                <Animated.Text
                  style={[
                    styles.playCircleText,
                    { color: trailerHoverColor, transform: [{ translateX: trailerArrowShift }] },
                  ]}
                >
                  {'\u25B6'}
                </Animated.Text>
              </Animated.View>
              <Animated.Text
                style={[
                  styles.btnGhostText,
                  {
                    color: trailerHoverColor,
                    textShadowColor: colors.yellow,
                    textShadowOffset: { width: 0, height: 0 },
                    textShadowRadius: trailerTextGlow,
                  },
                ]}
              >
                Watch the Trailer
              </Animated.Text>
            </Pressable>
          </View>
        </View>


        <View
          pointerEvents="none"
          style={[
            styles.platformScore,
            {
              right: horizontalPadding,
              bottom: isCompact ? 54 : 30,
            },
          ]}
        >
          <Text style={[styles.platformText, { fontSize: scoreFontSize }]}>
            PC {'\u00B7'} PS5 {'\u00B7'} XBOX SERIES X
          </Text>
          <Text style={[styles.scoreStars, { fontSize: scoreFontSize }]}>{'\u2605\u2605\u2605\u2605\u2605'}</Text>
          <View style={styles.scoreRow}>
            <CountUp
              to={9.4}
              decimals={1}
              duration={1200}
              startOnMount
              style={[styles.scoreText, { fontSize: scoreFontSize }]}
            />
            <Text style={[styles.scoreText, { fontSize: scoreFontSize }]}> / 10</Text>
          </View>
        </View>

        <View pointerEvents="none" style={styles.scrollIndicator}>
          <Text style={styles.scrollText}>SCROLL</Text>
          <View style={styles.scrollTrack}>
            <Animated.View
              style={[
                styles.scrollDot,
                { opacity: dotOpacity, transform: [{ translateY: dotTranslate }] },
              ]}
            />
          </View>
        </View>
      </SafeAreaView>

      <TrailerModal
        ref={trailerModalRef}
        visible={trailerOpen}
        onClose={() => setTrailerOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.bg,
    position: 'relative',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  videoTint: {
    backgroundColor: 'rgba(18,4,7,0.24)',
  },
  grain: {
    width: '100%',
    height: '100%',
    opacity: 0.04,
  },
  vignette: {
    width: '100%',
    height: '100%',
    opacity: 0.1,
  },
  noPointerEvents: {
    pointerEvents: 'none',
  },
  safe: {
    flex: 1,
    justifyContent: 'space-between',
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    position: 'relative',
  },
  btnPink: {
    minHeight: 42,
    paddingVertical: 13,
    paddingHorizontal: 28,
  },
  btnPinkText: {
    fontFamily: fonts.heading,
    fontSize: 13,
    letterSpacing: 1.2,
    color: '#fff',
    position: 'relative',
    zIndex: 1,
  },
  btnArrow: {
    color: '#fff',
    fontSize: 10,
    position: 'relative',
    zIndex: 1,
  },
  content: {
    paddingBottom: 64,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  eyebrowRule: {
    width: 28,
    height: 1,
    backgroundColor: 'rgba(245,246,248,0.5)',
  },
  eyebrow: {
    fontFamily: fonts.headingSemiBold,
    fontSize: 11,
    letterSpacing: 2.6,
    color: colors.yellow,
    textShadowColor: 'rgba(255,233,74,0.35)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  title: {
    marginBottom: 16,
  },
  desc: {
    fontFamily: fonts.body,
    color: colors.muted,
    marginBottom: 26,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    flexWrap: 'wrap',
  },
  actionsStacked: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  btnGhost: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  btnGhostText: {
    fontFamily: fonts.heading,
    fontSize: 14,
    letterSpacing: 0.6,
    color: colors.white,
  },
  playCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.4,
    borderColor: 'rgba(245,246,248,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playCircleText: {
    color: colors.white,
    fontSize: 10,
  },
  scrollIndicator: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 14,
    alignItems: 'center',
    gap: 8,
  },
  scrollText: {
    fontFamily: fonts.headingSemiBold,
    fontSize: 10,
    letterSpacing: 2,
    color: 'rgba(245,246,248,0.55)',
    textAlign: 'center',
  },
  scrollTrack: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(245,246,248,0.2)',
    overflow: 'hidden',
  },
  scrollDot: {
    position: 'absolute',
    top: 0,
    left: -1.5,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
  platformScore: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  platformText: {
    fontFamily: fonts.headingSemiBold,
    letterSpacing: 2,
    color: 'rgba(245,246,248,0.28)',
  },
  scoreStars: {
    fontFamily: fonts.headingSemiBold,
    letterSpacing: 0.5,
    color: colors.yellow,
    textShadowColor: 'rgba(255,233,74,0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  scoreText: {
    fontFamily: fonts.heading,
    letterSpacing: 1,
    color: colors.yellow,
    textShadowColor: 'rgba(255,233,74,0.45)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 7,
  },
});
