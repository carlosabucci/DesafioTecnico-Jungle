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

const IMAGE_DISTRICT = require('../assets/media/media1.webp');
const IMAGE_PATCH = require('../assets/media/media2.webp');
const IMAGE_FACTION = require('../assets/media/Hero-Section-2.png');

const DISPATCHES = [
  {
    tag: 'UPDATE',
    tagColor: colors.yellow,
    image: IMAGE_DISTRICT,
    title: 'NEW DISTRICT REVEALED: THE SINK',
    date: 'Apr 14, 2026',
    readTime: '3 min read',
    body: 'The sprawling shanty-town known as The Sink opens its gates next month — full of smugglers, black-market fixers, and a faction lord no one has seen in daylight.',
  },
  {
    tag: 'PATCH',
    tagColor: colors.yellow,
    image: IMAGE_PATCH,
    title: 'V1.2 PATCH NOTES — COMBAT OVERHAUL',
    date: 'Apr 8, 2026',
    readTime: '5 min read',
    body: 'Melee systems rebuilt from the ground up. New weapon modification tree. PvP balancing across all Tier 3 gear. Plus 140+ bug fixes.',
  },
  {
    tag: 'FEATURE',
    tagColor: '#b28cff',
    image: IMAGE_FACTION,
    title: 'MEET THE FACTIONS: IRON COVENANT',
    date: 'Mar 28, 2026',
    readTime: '4 min read',
    body: 'The corporate enforcers of the upper ring. Disciplined, well-funded, and utterly ruthless. A deep-dive into their history, hierarchy, and loyalties.',
  },
];

function AllDispatchesLink() {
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

  const color = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(245,246,248,0.75)', colors.yellow],
  });
  const arrowShift = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 6] });
  const glowRadius = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 8] });

  return (
    <Pressable style={styles.allLink} onHoverIn={() => setHovered(true)} onHoverOut={() => setHovered(false)}>
      <Animated.Text
        style={[
          styles.allLinkText,
          { color, textShadowColor: colors.yellow, textShadowRadius: glowRadius, textShadowOffset: { width: 0, height: 0 } },
        ]}
      >
        ALL DISPATCHES
      </Animated.Text>
      <Animated.Text style={[styles.allLinkArrow, { color, transform: [{ translateX: arrowShift }] }]}>
        {'→'}
      </Animated.Text>
    </Pressable>
  );
}

function DispatchCard({ item }: { item: (typeof DISPATCHES)[number] }) {
  const [hovered, setHovered] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: hovered ? 1 : 0,
      duration: hovered ? 260 : 220,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [anim, hovered]);

  const glowOpacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.22] });
  const liftY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -5] });

  return (
    <AnimatedPressable
      style={[styles.cardTouchable, { transform: [{ translateY: liftY }] }]}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
    >
      <AngledImage
        source={item.image}
        cut={24}
        style={styles.thumb}
        glowColor={item.tagColor}
        glowOpacity={glowOpacity}
      />

      <AngledPanel
        color={colors.bgCard}
        cut={16}
        style={styles.cardBody}
        glowColor={item.tagColor}
        glowOpacity={glowOpacity}
      >
        <View style={[styles.tag, { borderColor: item.tagColor }]}>
          <Text style={[styles.tagText, { color: item.tagColor }]}>{item.tag}</Text>
        </View>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.meta}>
          {item.date} · {item.readTime}
        </Text>
        <Text style={styles.cardText}>{item.body}</Text>
      </AngledPanel>
    </AnimatedPressable>
  );
}

export default function DispatchSection() {
  const { width } = useWindowDimensions();
  const isWide = width >= 820;
  const isMedium = width >= 620;
  const horizontalPadding = scale(width, 0.055, 18, 64);
  const titleSize = scale(width, 0.048, 30, 46);

  return (
    <View style={[styles.section, { paddingHorizontal: horizontalPadding }]}>
      <LinearGradient
        colors={[colors.bgStoryEnd, colors.bgWorldEnd]}
        style={[StyleSheet.absoluteFill, styles.noPointerEvents]}
      />

      <View style={[styles.headRow, !isMedium && styles.headRowStacked]}>
        <SectionHeading eyebrow="DISPATCH" lines={['LATEST FROM', 'THE CITY.']} titleSize={titleSize} />
        <FadeContent direction="left" distance={16} delay={180}>
          <AllDispatchesLink />
        </FadeContent>
      </View>

      <View style={[styles.grid, !isWide && styles.gridStacked]}>
        {DISPATCHES.map((d, i) => (
          <FadeContent
            key={d.title}
            style={[styles.card, isWide && styles.cardWide]}
            distance={28}
            delay={i * 110}
          >
            <DispatchCard item={d} />
          </FadeContent>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: colors.bgStoryEnd,
    paddingVertical: 72,
    position: 'relative',
    overflow: 'hidden',
  },
  noPointerEvents: {
    pointerEvents: 'none',
  },
  headRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 36,
  },
  headRowStacked: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 16,
  },
  allLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  allLinkText: {
    fontFamily: fonts.headingSemiBold,
    fontSize: 12,
    letterSpacing: 1.6,
    color: 'rgba(245,246,248,0.75)',
  },
  allLinkArrow: {
    color: 'rgba(245,246,248,0.75)',
    fontSize: 14,
  },
  grid: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 20,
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
  thumb: {
    width: '100%',
    aspectRatio: 16 / 10,
    overflow: 'hidden',
  },
  cardBody: {
    padding: 20,
  },
  tag: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 12,
  },
  tagText: {
    fontFamily: fonts.headingSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
  },
  cardTitle: {
    fontFamily: fonts.heading,
    fontSize: 17,
    letterSpacing: 0.2,
    color: colors.white,
    marginBottom: 8,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: 'rgba(245,246,248,0.4)',
    marginBottom: 12,
  },
  cardText: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 20,
    color: colors.muted,
  },
});
