import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { colors, fonts } from '../theme';
import { scale } from '../utils/responsive';
import { hexPoints } from '../utils/angledShape';
import { useNeonFlicker } from '../hooks/useNeonFlicker';

const LOGO_SOURCE = require('../assets/media/citypunks-logo.png');

export type NavTarget = 'PLAY' | 'STORY' | 'WORLD' | 'NEWS' | 'COMMUNITY';

const NAV_LINKS: Array<{ label: NavTarget; target: NavTarget }> = [
  { label: 'PLAY', target: 'PLAY' },
  { label: 'STORY', target: 'STORY' },
  { label: 'WORLD', target: 'WORLD' },
  { label: 'NEWS', target: 'NEWS' },
  { label: 'COMMUNITY', target: 'COMMUNITY' },
];

type Props = {
  scrolled: boolean;
  onNavigate: (target: NavTarget) => void;
};

function NavbarPinkBg({ cut, glow, lit }: { cut: number; glow: number; lit: Animated.Value }) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const { w, h } = size;
  const hoverGlow = glow + 18;
  const hasMeasured = Number.isFinite(w) && w > 0 && Number.isFinite(h) && h > 0;
  const hoverScale = lit.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.06] });

  return (
    <>
      <View
        style={[StyleSheet.absoluteFill, styles.noPointerEvents]}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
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

function NavLinkItem({
  label,
  target,
  fontSize,
  onPress,
}: {
  label: NavTarget;
  target: NavTarget;
  fontSize: number;
  onPress: (target: NavTarget) => void;
}) {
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
    outputRange: ['rgba(245,246,248,0.85)', colors.pink],
  });
  const underlineScale = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const glowRadius = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 8] });

  return (
    <Pressable
      hitSlop={8}
      onPress={() => onPress(target)}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
    >
      <Animated.Text
        style={[
          styles.navLink,
          {
            fontSize,
            color,
            textShadowColor: colors.pink,
            textShadowRadius: glowRadius,
            textShadowOffset: { width: 0, height: 0 },
          },
        ]}
      >
        {label}
      </Animated.Text>
      <Animated.View
        style={[styles.navUnderline, { transform: [{ scaleX: underlineScale }] }]}
      />
    </Pressable>
  );
}

export default function Navbar({ scrolled, onNavigate }: Props) {
  const { width } = useWindowDimensions();
  const isWide = width >= 820;
  const horizontalPadding = scale(width, 0.055, 18, 64);
  const logoWidth = scale(width, 0.13, 92, 148);
  const logoHeight = scale(width, 0.038, 28, 40);
  const navFontSize = scale(width, 0.014, 11, 13);
  const navGap = scale(width, 0.022, 14, 28);

  const [menuOpen, setMenuOpen] = useState(false);
  const glassOpacity = useRef(new Animated.Value(0)).current;
  const navPlayFlicker = useNeonFlicker();

  useEffect(() => {
    Animated.timing(glassOpacity, {
      toValue: scrolled ? 1 : 0,
      duration: 260,
      useNativeDriver: true,
    }).start();
  }, [glassOpacity, scrolled]);

  const handleNavigate = (target: NavTarget) => {
    setMenuOpen(false);
    onNavigate(target);
  };

  return (
    <Animated.View pointerEvents="box-none" style={styles.shell}>
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          styles.glassPane,
          Platform.OS === 'web' ? styles.webGlass : null,
          { opacity: glassOpacity },
        ]}
      />

      <SafeAreaView>
        <View style={[styles.header, { paddingHorizontal: horizontalPadding }]}>
          <Pressable
            style={[styles.logoFrame, { width: logoWidth, height: logoHeight }]}
            onPress={() => handleNavigate('PLAY')}
            hitSlop={8}
          >
            <Image
              source={LOGO_SOURCE}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
              style={styles.logoImage}
            />
          </Pressable>

          {isWide && (
            <View style={[styles.nav, { gap: navGap }]}>
              {NAV_LINKS.map(({ label, target }) => (
                <NavLinkItem
                  key={label}
                  label={label}
                  target={target}
                  fontSize={navFontSize}
                  onPress={handleNavigate}
                />
              ))}
            </View>
          )}

          <View style={styles.headerRight}>
            <Pressable
              style={[styles.playButton, styles.btnPinkSm]}
              onPress={() => handleNavigate('PLAY')}
              {...navPlayFlicker.hoverHandlers}
            >
              <NavbarPinkBg cut={7} glow={1} lit={navPlayFlicker.lit} />
              <Text style={styles.btnArrow}>{'\u25B6'}</Text>
              <Text style={styles.playButtonText}>PLAY NOW</Text>
            </Pressable>

            {!isWide && (
              <Pressable style={styles.menuBtn} onPress={() => setMenuOpen(true)} hitSlop={10}>
                <View style={styles.menuBar} />
                <View style={styles.menuBar} />
                <View style={styles.menuBar} />
              </Pressable>
            )}
          </View>
        </View>
      </SafeAreaView>

      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <Pressable style={styles.menuBackdrop} onPress={() => setMenuOpen(false)}>
          <SafeAreaView style={styles.menuPanel}>
            {NAV_LINKS.map(({ label, target }) => (
              <Pressable key={label} style={styles.menuItem} onPress={() => handleNavigate(target)}>
                <Text style={styles.menuItemText}>{label}</Text>
              </Pressable>
            ))}
          </SafeAreaView>
        </Pressable>
      </Modal>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shell: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
  },
  glassPane: {
    backgroundColor: 'rgba(7, 2, 5, 0.54)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(245, 246, 248, 0.08)',
  },
  webGlass: {
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
  } as object,
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
    paddingTop: 10,
    paddingBottom: 10,
  },
  logoFrame: {
    justifyContent: 'center',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  nav: {
    flexDirection: 'row',
    gap: 26,
  },
  navLink: {
    fontFamily: fonts.headingSemiBold,
    fontSize: 13,
    letterSpacing: 1.6,
    color: 'rgba(245,246,248,0.85)',
  },
  navUnderline: {
    marginTop: 3,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: colors.pink,
    transformOrigin: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  noPointerEvents: {
    pointerEvents: 'none',
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    position: 'relative',
  },
  btnPinkSm: {
    minHeight: 30,
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  playButtonText: {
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
  menuBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'rgba(245,246,248,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  menuBar: {
    width: 14,
    height: 1.5,
    backgroundColor: colors.white,
    borderRadius: 1,
  },
  menuBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4,1,2,0.9)',
  },
  menuPanel: {
    paddingTop: 24,
    paddingHorizontal: 24,
    gap: 4,
  },
  menuItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(245,246,248,0.1)',
  },
  menuItemText: {
    fontFamily: fonts.heading,
    fontSize: 20,
    letterSpacing: 1.4,
    color: colors.white,
  },
});
