import { createContext, useContext, useRef, useState } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

// A cheap "something scrolled" pulse. ScrollFloat instances re-measure
// their own position (via measureInWindow) whenever this ticks, instead of
// every consumer tracking scrollY/layout math independently.
export const ScrollTickContext = createContext(0);

export function useScrollTick() {
  return useContext(ScrollTickContext);
}

// Own the tick state + throttled onScroll handler. The caller provides
// `tick` to ScrollTickContext and wires `onScroll` to its ScrollView.
export function useScrollTickEmitter() {
  const [tick, setTick] = useState(0);
  const last = useRef(0);

  const onScroll = (_e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const now = Date.now();
    if (now - last.current < 80) return;
    last.current = now;
    setTick((t) => t + 1);
  };

  return { tick, onScroll };
}
