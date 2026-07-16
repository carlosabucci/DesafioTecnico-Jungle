import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { colors, fonts } from '../theme';
import { scale } from '../utils/responsive';
import FadeContent from './FadeContent';

const COLUMNS = [
  { title: 'GAME', links: ['Play', 'Story', 'World', 'Characters'] },
  { title: 'COMMUNITY', links: ['News', 'Forums', 'Discord', 'Leaderboard'] },
  { title: 'COMPANY', links: ['About', 'Careers', 'Press', 'Contact'] },
  { title: 'SUPPORT', links: ['Help Center', 'Report a Bug', 'Accessibility', 'Status'] },
];

const LEGAL_LINKS = ['Privacy Policy', 'Terms of Service', 'Cookie Settings'];

function FooterLink({ label }: { label: string }) {
  const [hovered, setHovered] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: hovered ? 1 : 0,
      duration: hovered ? 180 : 240,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [anim, hovered]);

  const color = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(245,246,248,0.75)', colors.pink],
  });
  const translateX = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 4] });

  return (
    <Pressable
      hitSlop={4}
      style={styles.linkRow}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
    >
      <Animated.Text style={[styles.link, { color, transform: [{ translateX }] }]}>{label}</Animated.Text>
    </Pressable>
  );
}

export default function Footer() {
  const { width } = useWindowDimensions();
  const isWide = width >= 700;
  const horizontalPadding = scale(width, 0.055, 18, 64);

  return (
    <View style={[styles.footer, { paddingHorizontal: horizontalPadding }]}>
      <View style={[styles.columns, !isWide && styles.columnsStacked]}>
        {COLUMNS.map((col, i) => (
          <FadeContent key={col.title} style={styles.column} distance={18} delay={i * 90}>
            <Text style={styles.colTitle}>{col.title}</Text>
            {col.links.map((link) => (
              <FooterLink key={link} label={link} />
            ))}
          </FadeContent>
        ))}
      </View>

      <View style={styles.divider} />

      <FadeContent distance={12} duration={520}>
        <View style={[styles.legalRow, !isWide && styles.legalRowStacked]}>
          <Text style={styles.copyright}>© 2026 CityPunks. All rights reserved.</Text>
          <View style={styles.legalLinks}>
            {LEGAL_LINKS.map((link) => (
              <Pressable key={link} hitSlop={4}>
                <Text style={styles.legalLink}>{link}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </FadeContent>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    backgroundColor: colors.bg,
    paddingTop: 56,
    paddingBottom: 32,
  },
  columns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 32,
    marginBottom: 40,
  },
  columnsStacked: {
    flexDirection: 'column',
  },
  column: {
    minWidth: 140,
    flexGrow: 1,
    flexBasis: 140,
    gap: 12,
  },
  colTitle: {
    fontFamily: fonts.headingSemiBold,
    fontSize: 11,
    letterSpacing: 1.8,
    color: 'rgba(245,246,248,0.4)',
    marginBottom: 4,
  },
  linkRow: {
    paddingVertical: 2,
  },
  link: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: 'rgba(245,246,248,0.75)',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: 24,
  },
  legalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  legalRowStacked: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 16,
  },
  copyright: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: 'rgba(245,246,248,0.35)',
  },
  legalLinks: {
    flexDirection: 'row',
    gap: 20,
  },
  legalLink: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: 'rgba(245,246,248,0.35)',
  },
});
