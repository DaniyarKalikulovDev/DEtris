# Detris

A falling-blocks mobile game for learning German sentence structure. German words for the subject, verb, and object of a sentence drop down the board; you drag each one into its matching color zone before it lands. Get it right and the sentence completes, get it wrong and you lose a life. Speed ramps up the longer a run goes.

Built with Expo SDK 56 / React Native / TypeScript, Expo Router for navigation, no backend.

## Gameplay

- Four-step interactive tutorial (color roles → word order → verb conjugation → full sentence) before the first real game
- 210 generated sentences with cycling word/article choices, so the same sentence doesn't play out identically twice
- Level scales with a run: every 10 correct sentences raises drop speed and the score bonus, capped so it never becomes unplayable
- Streak multiplier on top of that, with its own 15-tier color ladder
- Three lives, each with its own shake-then-fall animation on a miss
- Selectable background music (8 tracks, loudness-matched to each other and to the sound effects), position and choice both survive a full app close, not just backgrounding
- Haptics + sound on every meaningful action, all independently toggleable
- Tapping the falling block cycles through word choices directionally — right side (or bottom, if switched to horizontal zones in Settings) moves forward, the other side moves back, so overshooting the right word costs one extra tap instead of cycling all the way around

## Engineering notes

A few decisions worth calling out, since a falling-blocks game sounds simpler than it turned out to be:

- **The hard-drop swipe is detected on release, not mid-drag.** The first version checked gesture velocity on every touch-move event, which meant a slow deliberate drag with any hand jitter could get misread as a flick and slam the block down. Moving the velocity check to `onPanResponderRelease` fixed it — same as how a real phone keyboard's swipe-to-delete only commits once you lift your finger, not the moment your finger crosses some speed threshold mid-swipe.
- **The board is the same size on every device, on purpose.** An earlier version sized it to fill whatever vertical space was available, which meant a bigger phone rendered more rows — and since blocks fall one row per fixed time interval, a taller board gave large-screen players measurably more real-world reaction time for the same nominal speed. Board size is now fixed; the device-to-device difference in available space is absorbed as empty margin below the board instead of inside the gameplay area.
- **Settings live in a hand-rolled store on `useSyncExternalStore`**, not Context — every screen that reads a setting re-renders only when that value actually changes, and there's no provider tree to keep in sync.
- **One shared `Animated.Value` drives the scrolling background** across every screen it appears on, so switching screens never restarts or jumps the pattern. It's explicitly paused while the board is open (where it isn't shown) and resumes from the same position and speed rather than from zero.
- **Background music is loudness-normalized**, not just volume-matched — the source tracks varied by up to 10dB in perceived loudness before an `ffmpeg loudnorm` pass brought them within a fraction of a dB of each other, so picking a different track in Settings doesn't also mean picking a different volume.
- **The music track picker is a real route, not an animated overlay state.** It was originally a second "page" hand-toggled inside the Settings modal with a custom `Animated` cross-fade. Getting it to feel identical to the rest of the app's navigation meant fighting a hand-rolled animation to approximate what Expo Router already does by default — so it's now its own screen under `src/app/`, reached with `router.push`. Same transition as every other screen, for free, and less code to maintain.

## Project structure

```
src/
  app/            Screens (Expo Router file-based routing)
  audio/          Music player singleton + track registry
  components/     Shared UI — scrolling background and its pan-progress
                  driver, bottom nav, settings overlay
  data/           Generated sentence bank
  settings/       Reactive settings store (AsyncStorage-backed)
  storage/        Tutorial-completion / high-score persistence
```

## Running it

```bash
npm install
npx expo start
```

Opens in an iOS simulator, Android emulator, or Expo Go. Icon and splash screen only render in a real prebuild/EAS build, not in Expo Go.

## Status

Feature-complete, submitting to the App Store and Google Play.
