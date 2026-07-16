import { useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';

// Drives a "broken neon sign" power-on: a few uneven on/off blips that
// settle into a steady lit state, mirroring the hover-in; hover-out just
// cuts the light. Backing value stays in [0, 1] and animates on the
// native driver only (opacity/scale), so it's cheap to layer under a glow.
export function useNeonFlicker() {
  const [active, setActive] = useState(false);
  const lit = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      lit.stopAnimation();
      lit.setValue(0);
      Animated.sequence([
        Animated.timing(lit, { toValue: 1, duration: 55, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(lit, { toValue: 0.15, duration: 45, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(lit, { toValue: 0.9, duration: 60, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(lit, { toValue: 0.25, duration: 40, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(lit, { toValue: 1, duration: 35, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(lit, { toValue: 0.55, duration: 30, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(lit, { toValue: 1, duration: 140, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]).start();
    } else {
      lit.stopAnimation();
      Animated.timing(lit, {
        toValue: 0,
        duration: 220,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start();
    }
  }, [active, lit]);

  const hoverHandlers = {
    onHoverIn: () => setActive(true),
    onHoverOut: () => setActive(false),
    onPressIn: () => setActive(true),
    onPressOut: () => setActive(false),
  };

  return { lit, hoverHandlers };
}
