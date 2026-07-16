import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { colors, fonts } from '../theme';
import { scale } from '../utils/responsive';
import AngledImage from './AngledImage';
import AngledPanel from './AngledPanel';
import FadeContent from './FadeContent';
import SectionHeading from './SectionHeading';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const IMAGE_A = require('../assets/media/media1.webp');
const IMAGE_B = require('../assets/media/media2.webp');

const FEATURES = [
  {
    index: '01',
    image: IMAGE_A,
    title: 'OPEN WORLD EXPLORATION',
    body: 'Twelve fully realized districts, each with its own power structure, subculture, and secrets. Every alley hides a contract; every rooftop, a view worth dying for. The city remembers what you do.',
    link: 'EXPLORE THE MAP',
  },
  {
    index: '02',
    image: IMAGE_B,
    title: 'DEEP FACTION SYSTEM',
    body: 'Choose your allegiance — or sell it to the highest bidder. Six rival factions fight for control. Every alliance shifts the power balance. Every betrayal has consequences. No two playthroughs are the same.',
    link: 'MEET THE FACTIONS',
  },
];

function FeatureLink({ label }: { label: string }) {
  const [hovered, setHovered] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: hovered ? 1 : 0,
      duration: hovered ? 200 : 260,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [anim, hovered]);

  const arrowShift = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 6] });
  const glowRadius = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 8] });

  return (
    <Pressable style={styles.link} onHoverIn={() => setHovered(true)} onHoverOut={() => setHovered(false)}>
      <Animated.Text
        style={[
          styles.linkText,
          {
            textShadowColor: colors.yellow,
            textShadowRadius: glowRadius,
            textShadowOffset: { width: 0, height: 0 },
          },
        ]}
      >
        {label}
      </Animated.Text>
      <Animated.Text style={[styles.linkArrow, { transform: [{ translateX: arrowShift }] }]}>
        {'→'}
      </Animated.Text>
    </Pressable>
  );
}

function FeatureCard({ feature }: { feature: (typeof FEATURES)[number] }) {
  const [hovered, setHovered] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: hovered ? 1 : 0,
      duration: hovered ? 420 : 320,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [anim, hovered]);

  const glowOpacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.32] });
  const liftY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });

  return (
    <AnimatedPressable
      style={[styles.cardTouchable, { transform: [{ translateY: liftY }] }]}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
    >
      <AngledImage
        source={feature.image}
        cut={35}
        style={styles.imageBox}
        glowColor={colors.pink}
        glowOpacity={glowOpacity}
      />
      <AngledPanel
        color={colors.bgCard}
        cut={20}
        style={styles.cardBody}
        glowColor={colors.pink}
        glowOpacity={glowOpacity}
      >
        <Text style={styles.cardIndex}>
          {feature.index} {'//'}
        </Text>
        <Text style={styles.cardTitle}>{feature.title}</Text>
        <Text style={styles.cardText}>{feature.body}</Text>
        <FeatureLink label={feature.link} />
      </AngledPanel>
    </AnimatedPressable>
  );
}

export default function FeaturesSection() {
  const { width } = useWindowDimensions();
  const isWide = width >= 820;
  const horizontalPadding = scale(width, 0.055, 18, 64);
  const titleSize = scale(width, 0.048, 30, 46);

  return (
    <View style={[styles.section, { paddingHorizontal: horizontalPadding }]}>
      <LinearGradient
        colors={[colors.bg, colors.bgStoryEnd]}
        style={[StyleSheet.absoluteFill, styles.noPointerEvents]}
      />

      <SectionHeading
        eyebrow="WHAT AWAITS"
        lines={['BUILT DIFFERENT.']}
        titleSize={titleSize}
        style={styles.heading}
      />

      <View style={[styles.grid, !isWide && styles.gridStacked]}>
        {FEATURES.map((f, i) => (
          <FadeContent
            key={f.index}
            style={[styles.card, isWide && styles.cardWide]}
            distance={34}
            delay={i * 130}
          >
            <FeatureCard feature={f} />
          </FadeContent>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: colors.bg,
    paddingVertical: 72,
    position: 'relative',
    overflow: 'hidden',
  },
  noPointerEvents: {
    pointerEvents: 'none',
  },
  heading: {
    marginBottom: 40,
    color: colors.yellow,
  },
  grid: {
    flexDirection: 'row',
    gap: 24,
  },
  gridStacked: {
    flexDirection: 'column',
  },
  card: {
    flex: 1,
  },
  cardWide: {
    flexBasis: 0,
  },
  cardTouchable: {
    flex: 1,
  },
  imageBox: {
    width: '100%',
    aspectRatio: 4 / 3,
    overflow: 'hidden',
  },
  cardBody: {
    padding: 22,
  },
  cardIndex: {
    fontFamily: fonts.headingSemiBold,
    fontSize: 11,
    letterSpacing: 2,
    color: colors.yellow,
    marginBottom: 10,
  },
  cardTitle: {
    fontFamily: fonts.heading,
    fontSize: 22,
    letterSpacing: 0.4,
    color: colors.white,
    marginBottom: 12,
  },
  cardText: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 22,
    color: colors.muted,
    marginBottom: 18,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
  },
  linkText: {
    fontFamily: fonts.headingSemiBold,
    fontSize: 12,
    letterSpacing: 1.6,
    color: colors.yellow,
  },
  linkArrow: {
    color: colors.yellow,
    fontSize: 14,
  },
});
