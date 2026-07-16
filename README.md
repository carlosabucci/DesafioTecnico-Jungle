# CityPunks

A landing page for a fictional AAA cyberpunk RPG, built as a technical challenge for **Jungle Gaming**.

Single Expo/React Native codebase, shipped to the browser via `react-native-web` — same components that would run on iOS/Android are what render the web build, no parallel web-only implementation.

## Demo

▶️ [Watch the full demo video](https://github.com/carlosabucci/DesafioTecnico-Jungle/raw/refs/heads/main/assets/media/video.mp4)
 
## Tech stack

- **Expo** (React Native + `react-native-web`) — TypeScript, strict mode
- **react-native-svg** — the angled/chamfered card, button and glow shapes
- **expo-video**, **expo-linear-gradient**, **expo-font**, **expo-splash-screen**
- **GSAP** — used in one place only (`App.tsx`), to drive the eased smooth-scroll tween when the navbar jumps to a section, since RN's `ScrollView` has no easing API of its own
- No animation library beyond React Native's own `Animated` API. Every effect on the page — the glitch title, the neon power-on flicker, scroll-triggered reveals, the count-up score, the card hover-lift — is a small hand-built primitive. Several are deliberate **React Native ports of react-bits** components (`ScrollFloat`, `FadeContent`, `CountUp`), since react-bits itself targets the DOM (framer-motion/GSAP/CSS) and isn't usable in React Native as-is.

## Getting started

```bash
npm install
npm run web       # primary target — runs in the browser via react-native-web
npm run ios        # requires Xcode / iOS simulator
npm run android     # requires Android Studio / emulator
```

## Project structure

```
App.tsx                    scroll container, section layout, nav scroll-tween
components/
  HeroScreen.tsx            video hero, glitch title, CTA buttons, score counter, scroll cue
  Navbar.tsx                 glass navbar, section nav, mobile menu
  FeaturesSection.tsx        "what awaits" card grid
  DispatchSection.tsx        news/dispatch card grid
  CTASection.tsx             closing CTA
  Footer.tsx
  SectionHeading.tsx
  GlitchTitle.tsx             hover-triggered glitch/flicker title text
  ScrollFloat.tsx             per-word fade/float-in on scroll-into-view (react-bits port)
  FadeContent.tsx             generic fade/rise/scale-in on scroll-into-view (react-bits port)
  CountUp.tsx                  animated number counter (react-bits port)
  AngledButton.tsx             shared chamfered-corner button + neon hover glow
  AngledPanel.tsx / AngledImage.tsx   shared chamfered-corner panel/image clip + glow tint
  TrailerModal.tsx              fullscreen trailer video player
contexts/ScrollTick.tsx        scroll-position "pulse" consumed by the reveal components
hooks/useNeonFlicker.ts        shared "power-on" flicker hover animation
utils/
  responsive.ts                 scale() helper for width-based responsive sizing
  angledShape.ts                 SVG point math for the chamfered-corner shapes
scripts/gen_textures.py        generates the grain/vignette overlay PNGs in assets/media
```

## Design notes

- **Scroll-triggered reveals without a browser API.** `ScrollFloat`/`FadeContent`/`CountUp` can't rely on `IntersectionObserver` since they also need to work on native. Instead they re-measure their own on-screen position (`measureInWindow`) whenever `ScrollTick` pulses — a throttled tick fired from the page's single `ScrollView.onScroll`. Cheap, since there's exactly one scroll container for the whole page.
- **One shape system.** The chamfered (cut-corner) look on every card, button and image is generated from a shared SVG point helper (`utils/angledShape.ts`) rather than per-component, so the glow/hover treatment stays consistent everywhere it's used.
- **Textures over images.** The film grain and vignette overlays in the hero are procedurally generated (`scripts/gen_textures.py`) rather than sourced as stock images.

## Known limitations

- No automated test suite — this was a time-boxed challenge; happy to walk through a testing strategy in review.
- No backend/CMS — the dispatch/news and feature content is static data in the components.
- React Native's `Animated` module logs a one-time "native driver not supported on web" warning in the console — expected on `react-native-web`, since only the native runtimes have `RCTAnimation`; it doesn't affect behavior.
