import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { colors, fonts } from '../theme';
import { scale } from '../utils/responsive';
import AngledButton from './AngledButton';
import FadeContent from './FadeContent';
import ScrollFloat from './ScrollFloat';

export default function CTASection() {
  const { width } = useWindowDimensions();
  const isCompact = width < 480;
  const titleSize = scale(width, 0.075, 34, 62);

  return (
    <View style={styles.section}>
      <LinearGradient
        colors={[colors.bgWorldEnd, colors.purpleGlow + '55', colors.bg]}
        locations={[0, 0.46, 1]}
        style={[StyleSheet.absoluteFill, styles.noPointerEvents]}
      />

      <View style={styles.content}>
        <ScrollFloat
          text="FREE TO PLAY · NO PAY TO WIN"
          style={styles.eyebrow}
          containerStyle={styles.centerRow}
          delayStep={22}
          distance={8}
        />

        <ScrollFloat
          text="THE CITY"
          style={[styles.title, styles.titleWhite, { fontSize: titleSize, lineHeight: titleSize * 1.05 }]}
          containerStyle={styles.centerRow}
          delayStep={40}
        />
        <ScrollFloat
          text="NEEDS YOU."
          style={[styles.title, styles.titleAccent, { fontSize: titleSize, lineHeight: titleSize * 1.05 }]}
          containerStyle={[styles.centerRow, styles.titleGap]}
          delayStep={40}
        />

        <FadeContent delay={260} distance={14}>
          <Text style={styles.subtitle}>
            2 million players online. Join the city — carve your legend.
          </Text>
        </FadeContent>

        <FadeContent delay={380} distance={18} scaleFrom={0.94}>
          <View style={[styles.actions, isCompact && styles.actionsStacked]}>
            <AngledButton label="PLAY FREE NOW" icon="▶" variant="solid" cut={10} glow={1} />
            <AngledButton label="WATCH TRAILER" icon="⊙" variant="outline" cut={10} glow={0} />
          </View>
        </FadeContent>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: colors.bgWorldEnd,
    paddingVertical: 96,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  noPointerEvents: {
    pointerEvents: 'none',
  },
  content: {
    alignItems: 'center',
    maxWidth: 640,
  },
  centerRow: {
    justifyContent: 'center',
  },
  titleGap: {
    marginBottom: 22,
  },
  eyebrow: {
    fontFamily: fonts.headingSemiBold,
    fontSize: 12,
    letterSpacing: 3,
    color: colors.pink,
    marginBottom: 22,
  },
  title: {
    fontFamily: fonts.heading,
    textAlign: 'center',
  },
  titleWhite: {
    color: colors.white,
  },
  titleAccent: {
    color: colors.accent,
    textShadowColor: colors.accent,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 24,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.yellow,
    textAlign: 'center',
    marginBottom: 40,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  actionsStacked: {
    flexDirection: 'column',
  },
});
