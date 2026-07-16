import { useCallback, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  View,
} from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import gsap from 'gsap';
import {
  useFonts,
  Rajdhani_600SemiBold,
} from '@expo-google-fonts/rajdhani';
import { ChakraPetch_700Bold } from '@expo-google-fonts/chakra-petch';
import { Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';
import HeroScreen from './components/HeroScreen';
import FeaturesSection from './components/FeaturesSection';
import DispatchSection from './components/DispatchSection';
import CTASection from './components/CTASection';
import Footer from './components/Footer';
import Navbar, { NavTarget } from './components/Navbar';
import { colors } from './theme';
import { ScrollTickContext, useScrollTickEmitter } from './contexts/ScrollTick';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const scrollRef = useRef<ScrollView>(null);
  const scrollTween = useRef({ y: 0 });
  const sectionOffsets = useRef<Record<NavTarget, number>>({
    PLAY: 0,
    STORY: 0,
    WORLD: 0,
    NEWS: 0,
    COMMUNITY: 0,
  });
  const navScrolledRef = useRef(false);
  const [navScrolled, setNavScrolled] = useState(false);

  const [fontsLoaded] = useFonts({
    Rajdhani_600SemiBold,
    ChakraPetch_700Bold,
    Inter_400Regular,
    Inter_500Medium,
  });

  const onLayout = useCallback(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded]);

  const { tick, onScroll } = useScrollTickEmitter();

  const setSectionOffset = useCallback((target: NavTarget, event: LayoutChangeEvent) => {
    sectionOffsets.current[target] = event.nativeEvent.layout.y;
  }, []);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      onScroll(event);

      const y = event.nativeEvent.contentOffset.y;
      scrollTween.current.y = y;
      const nextScrolled = y > 18;
      if (nextScrolled !== navScrolledRef.current) {
        navScrolledRef.current = nextScrolled;
        setNavScrolled(nextScrolled);
      }
    },
    [onScroll]
  );

  const scrollToSection = useCallback((target: NavTarget) => {
    const reduceMotion =
      Platform.OS === 'web' &&
      (globalThis as typeof globalThis & { matchMedia?: (query: string) => { matches: boolean } })
        .matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const navOffset = 78;
    const targetY = Math.max(0, sectionOffsets.current[target] - navOffset);

    gsap.killTweensOf(scrollTween.current);
    gsap.to(scrollTween.current, {
      y: targetY,
      duration: reduceMotion ? 0 : 1,
      ease: 'power3.inOut',
      overwrite: 'auto',
      onUpdate: () => {
        scrollRef.current?.scrollTo({ y: scrollTween.current.y, animated: false });
      },
    });
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }} onLayout={onLayout}>
      <StatusBar style="light" />
      <ScrollTickContext.Provider value={tick}>
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          <View onLayout={(event) => setSectionOffset('PLAY', event)}>
            <HeroScreen />
          </View>
          <View onLayout={(event) => setSectionOffset('STORY', event)}>
            <FeaturesSection />
          </View>
          <View onLayout={(event) => setSectionOffset('WORLD', event)}>
            <DispatchSection />
          </View>
          <View onLayout={(event) => setSectionOffset('NEWS', event)}>
            <CTASection />
          </View>
          <View onLayout={(event) => setSectionOffset('COMMUNITY', event)}>
            <Footer />
          </View>
        </ScrollView>
      </ScrollTickContext.Provider>
      <Navbar scrolled={navScrolled} onNavigate={scrollToSection} />
    </View>
  );
}
