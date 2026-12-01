<!-- app/components/shared/BubbleBackground.vue
     The soft blue bubbles behind every page, from the Figma designs (402 x 874).
     The bubbles have three looks:
     - "start": the start screen (behind the gears)
     - "pin":   the PIN screen (behind the keypad)
     - "page":  all other pages (the "Background Gear" design: top, middle and bottom)
     It is shown once in app/layouts/default.vue, so pages never add it themselves. The layout stays on the screen while
     the page changes, so the bubbles are not removed and drawn again: when the look changes, every bubble flows to its
     new place and takes its new shape and color. A page chooses its look with
     definePageMeta({ bubbleBackground: "start" }) or "pin". Without it, the page gets "page".

     Which bubble goes where (start → PIN → other pages):
     - the two bubbles on the left  →  both into the one bubble at the top left  →  the two shapes at the top
       (on the PIN screen the light one is hidden under the dark one, so it looks like one bubble, as in Figma)
     - the two bubbles behind the gears  →  the big bubbles behind the keypad  →  the two shapes in the middle
     - the two bubbles at the bottom right  →  the bottom right of the PIN screen  →  the two shapes at the bottom

     The colors are "light", "mid" and "soft": three pale versions of the accent color (--color-bubble-light, ... in
     app/assets/css/main.css). They change with "Kleur van de app" in Instellingen.
     Usage (in the layout): <BubbleBackground mode="page" /> -->
<script lang="ts">
// One bubble: for every look ("start", "pin", "page") its shape, color and where it is placed from the top.
// Record<string, string> means: an object with a text for every look
interface Bubble {
  name: string;
  driftClass: string;
  shapes: Record<string, string>;
  colors: Record<string, string>;
  tops: Record<string, string>;
}

// How long the bubbles take to flow to a new look, in milliseconds.
// About as long as the page animation (fade out + fade in, see app/assets/css/main.css)
const morphDuration = 800;

// Where a bubble is placed from the top. Every bubble is drawn in its own picture with the whole Figma frame in it,
// plus 100px extra above and below (y -100 to 1100), because some shapes stick out of the frame.
// So "-100px" puts the Figma frame exactly at the top of the screen.
const placeAtTop = "-100px";
// The bottom bubbles of the start and PIN screens: where they are in Figma, but on a screen taller than 874px they move
// down with the bottom of the screen (100% - 974px puts y 874 of the frame at the bottom), so they never stop in a straight line
const placeAtBottomOnTallScreens = "max(-100px, calc(100% - 974px))";
// The middle shapes of the other pages: y 300 of the frame is at 35% of the screen height, so they stay in the middle
const placeInMiddle = "calc(35% - 400px)";
// The bottom shapes of the other pages: y 874 of the frame is always at the bottom of the screen
const placeAtBottom = "calc(100% - 974px)";

// The PIN bubble at the top left. Both left bubbles of the start screen flow into this shape
const pinTopLeft =
  "M137 19C137 58.2122 96.9856 90 47.6254 90C-1.73479 90 -52 77.7984 -52 38.5862C-52 -0.626011 -1.73479 -52 47.6254 -52C96.9856 -52 137 -20.2122 137 19Z";

export default defineComponent({
  props: {
    // "start", "pin" or "page": the look the bubbles should have now
    mode: { type: String, required: true },
  },
  data() {
    return {
      // The look the bubbles are flowing to (or have). The same as `mode`, but it only changes inside animateTo()
      targetMode: this.mode,
      // True once the background is on the screen in the browser. The settings are only known in the browser,
      // so the server and the browser draw the same thing first (otherwise Vue warns about a "hydration mismatch")
      isMounted: false,
      // The shapes the bubbles had when the last animation started. The animation flows from these
      // to the shapes of targetMode, so starting a new animation halfway also looks smooth
      fromShapes: [] as string[],
      // 0 = at the start of the animation (fromShapes), 1 = finished (the shapes of targetMode)
      progress: 1,
      // The number of the running animation frame, so the animation can be stopped (0 = none running)
      animationFrame: 0,
      // All bubbles, in drawing order (later ones are drawn on top of earlier ones)
      bubbles: [
        {
          name: "Left → top left → top, light",
          driftClass: "bubble-1",
          shapes: {
            start: "M144 554.5C144 615.527 91.1071 665 25.8605 665C-39.3862 665 -110 645.305 -110 584.278C-110 523.25 -39.3862 444 25.8605 444C91.1071 444 144 493.473 144 554.5Z",
            pin: pinTopLeft,
            page: "M448 86.5C448 162.991 403.171 264.5 319.5 264.5C79.5 191 -20.5 266.991 -20.5 190.5C-20.5 114.009 212.829 -52 296.5 -52C380.171 -52 448 10.0086 448 86.5Z",
          },
          colors: { start: "light", pin: "light", page: "soft" },
          tops: { start: placeAtTop, pin: placeAtTop, page: placeAtTop },
        },
        {
          name: "Left → top left → top, dark",
          driftClass: "bubble-2",
          shapes: {
            start: "M129 565.231C129 612.239 89.5091 648 33.6806 648C-22.1479 648 -79 633.373 -79 586.365C-79 539.358 -47.9376 458 7.89095 458C63.7195 458 129 518.224 129 565.231Z",
            pin: pinTopLeft,
            page: "M463.999 80C463.999 152.902 390.947 243 307 243C107.501 175 -49.5 269.5 1.50006 164C134.5 31 228.052 -52 311.999 -52C395.947 -52 463.999 7.09841 463.999 80Z",
          },
          colors: { start: "mid", pin: "mid", page: "mid" },
          tops: { start: placeAtTop, pin: placeAtTop, page: placeAtTop },
        },
        {
          name: "Behind the gears → behind the keypad → middle, light",
          driftClass: "bubble-3",
          shapes: {
            start: "M394 262C394 375.218 310.496 467 207.488 467C104.481 467 -7 430.462 -7 317.244C-7 204.025 104.481 57 207.488 57C310.496 57 394 148.782 394 262Z",
            pin: "M464.372 185.649C509.631 250.388 410.002 583.191 307.923 654.555C205.844 725.919 -44.7927 564.398 -90.0516 499.66C-135.31 434.921 -89.2484 324.589 12.8308 253.225C114.91 181.861 419.113 120.911 464.372 185.649Z",
            page: "M455.5 605.5C454.141 672.638 213.098 543 32.9489 580.5C-147.2 618 -77.7849 492.186 -77.7849 411C-77.7849 329.814 70.0984 304.5 172.33 304.5C398.205 343 415.283 475.5 455.5 605.5Z",
          },
          colors: { start: "light", pin: "light", page: "soft" },
          tops: { start: placeAtTop, pin: placeAtTop, page: placeInMiddle },
        },
        {
          name: "Behind the gears → behind the keypad → middle, dark",
          driftClass: "bubble-4",
          shapes: {
            start: "M360 264C360 363.411 292.463 444 209.151 444C125.839 444 41 413.066 41 313.655C41 214.244 125.839 84 209.151 84C292.463 84 360 164.589 360 264Z",
            pin: "M401.969 232.501C441.598 289.186 372.702 567.771 291.708 624.394C210.714 681.017 -1.14499 534.274 -40.7741 477.589C-80.4032 420.903 -46.8703 329.048 34.1237 272.425C115.118 215.802 362.34 175.815 401.969 232.501Z",
            page: "M448.163 562.942C533.771 698.5 152.5 475 32.1848 569.5C-71.2609 569.5 -61.4676 506.432 -61.4676 436.722C-61.4676 367.013 70.0798 322.5 173.525 322.5C322.91 322.5 414.839 498 448.163 562.942Z",
          },
          colors: { start: "mid", pin: "mid", page: "mid" },
          tops: { start: placeAtTop, pin: placeAtTop, page: placeInMiddle },
        },
        {
          name: "Bottom right → bottom right → bottom, light",
          driftClass: "bubble-5",
          shapes: {
            start: "M474 777C474 862.052 405.281 931 320.512 931C235.742 931 144 903.552 144 818.5C144 733.448 235.742 623 320.512 623C405.281 623 474 691.948 474 777Z",
            pin: "M478 856.5C478 923.05 424.066 977 357.535 977C291.004 977 219 955.523 219 888.972C219 822.422 291.004 736 357.535 736C424.066 736 478 789.95 478 856.5Z",
            page: "M448 825C448 915.022 352.189 988 234 988C115.811 988 -118.5 929.522 -118.5 839.5C-118.5 839.5 115.811 662 234 662C352.189 662 448 734.978 448 825Z",
          },
          colors: { start: "light", pin: "light", page: "light" },
          tops: { start: placeAtBottomOnTallScreens, pin: placeAtBottomOnTallScreens, page: placeAtBottom },
        },
        {
          name: "Bottom right → bottom right → bottom, dark",
          driftClass: "bubble-6",
          shapes: {
            start: "M452 770C452 840.692 393.143 898 320.539 898C247.935 898 174 876.003 174 805.31C174 734.618 247.935 642 320.539 642C393.143 642 452 699.308 452 770Z",
            pin: "M478 860.021C478 916.416 427.841 962.133 365.967 962.133C304.094 962.133 241.085 944.585 241.085 888.19C241.085 831.795 304.094 757.909 365.967 757.909C427.841 757.909 478 803.626 478 860.021Z",
            page: "M465.816 935.721C543.882 1059.99 271.928 904.779 178.556 935.721C86.691 935.721 -30 909.99 -30 837.5C-30 765.01 175.135 683 267 683C358.865 683 477 793.5 465.816 935.721Z",
          },
          colors: { start: "mid", pin: "mid", page: "mid" },
          tops: { start: placeAtBottomOnTallScreens, pin: placeAtBottomOnTallScreens, page: placeAtBottom },
        },
      ] as Bubble[],
    };
  },
  computed: {
    // True when "Bewegende achtergrond" is turned off in Instellingen ($settings, app/plugins/settings.ts):
    // the class "still-bubbles" stops the slow drift (see the <style> block)
    stillBubbles(): boolean {
      return this.isMounted && !this.$settings.state.movingBackground;
    },
    // Where the drawing sits from left to right. The start screen and the other pages keep the 402px drawing centered,
    // the PIN screen starts it at the left edge, as in Figma. On a 402px screen this is the same.
    // On other screens the drawing slides along with the bubbles (the transition classes are in the template)
    horizontalClass(): string {
      return this.targetMode === "pin" ? "left-0 translate-x-0" : "left-1/2 -translate-x-1/2";
    },
    // The start and PIN bubbles have soft blurred edges (2.5px, as in Figma), the other pages have sharp edges.
    // The blur fades along with the bubbles (transition on filter)
    blur(): string {
      return this.targetMode === "page" ? "blur(0px)" : "blur(2.5px)";
    },
  },
  watch: {
    // Runs when the user goes to a page with another look (for example from the PIN screen to the home screen)
    mode(newMode: string) {
      this.animateTo(newMode);
    },
  },
  // mounted() runs once, when the background is on the screen in the browser
  mounted() {
    this.isMounted = true;
  },
  // beforeUnmount() runs when the background leaves the screen: stop a running animation
  beforeUnmount() {
    cancelAnimationFrame(this.animationFrame);
  },
  methods: {
    // The shape of a bubble right now. morphPath (app/utils/morphPath.ts) blends the old shape into the new one
    shapeOf(bubble: Bubble, index: number): string {
      const target = bubble.shapes[this.targetMode]!;
      return this.progress >= 1 ? target : morphPath(this.fromShapes[index]!, target, this.progress);
    },
    // The color of a bubble: one of the color variables from main.css. When it changes (another look, or another
    // color theme) the browser blends the old color into the new one (transition-[fill] on the path)
    colorOf(bubble: Bubble): string {
      return `var(--color-bubble-${bubble.colors[this.targetMode]})`;
    },
    // Lets the bubbles flow to another look by moving `progress` from 0 to 1 in small steps.
    // requestAnimationFrame asks the browser to call us again right before it draws the next frame (about 60 times a second)
    animateTo(newMode: string) {
      cancelAnimationFrame(this.animationFrame);
      // Remember how the bubbles look right now (also when an animation was still running), then switch the target
      this.fromShapes = this.bubbles.map((bubble, index) => this.shapeOf(bubble, index));
      this.targetMode = newMode;
      // People who turned on "reduce motion" on their phone or computer get the new look straight away
      if (prefersReducedMotion()) {
        this.progress = 1;
        return;
      }
      this.progress = 0;
      const startTime = performance.now();
      const step = (now: number) => {
        // How far we are in time, from 0 to 1
        const time = Math.min((now - startTime) / morphDuration, 1);
        // "Ease in-out": slow at the start, faster in the middle, slow again at the end, so the movement feels soft
        this.progress = time < 0.5 ? 4 * time * time * time : 1 - Math.pow(-2 * time + 2, 3) / 2;
        if (time < 1) {
          this.animationFrame = requestAnimationFrame(step);
        }
      };
      this.animationFrame = requestAnimationFrame(step);
    },
  },
});
</script>

<template>
  <!-- fixed: the bubbles stay in place while the page changes or scrolls.
       left-1/2 + -translate-x-1/2 + max-w-[402px]: the same phone-width column as the layout.
       -z-10 puts it behind the content, overflow-hidden cuts off the parts of the bubbles outside the screen.
       aria-hidden: it is decoration only -->
  <div
    class="pointer-events-none fixed inset-y-0 left-1/2 -z-10 w-full max-w-[402px] -translate-x-1/2 overflow-hidden"
    :class="{ 'still-bubbles': stillBubbles }"
    aria-hidden="true"
  >
    <!-- Every bubble has its own picture: the whole Figma frame (402 wide) with 100px extra above and below.
         That way each bubble can be placed on its own (at the top, in the middle or at the bottom of the screen).
         :style sets `top` (see the place... values in the script) and the blur.
         transition-[top,left,translate,filter]: when the look changes, the picture slides to its new place and
         the blur fades, in the same time as the shapes (duration-800).
         overflow-visible: the parts of a shape outside the frame are still drawn (the outer div cuts them off at the
         screen edge), so the blur never shows a straight edge -->
    <svg
      v-for="(bubble, index) in bubbles"
      :key="bubble.name"
      class="absolute overflow-visible transition-[top,left,translate,filter] duration-800 ease-in-out motion-reduce:transition-none"
      :class="horizontalClass"
      :style="{ top: bubble.tops[targetMode], filter: blur }"
      width="402"
      height="1200"
      viewBox="0 -100 402 1200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <!-- The <g> carries the slow drift animation, the <path> the shape and color -->
      <g class="bubble" :class="bubble.driftClass">
        <path
          :d="shapeOf(bubble, index)"
          :style="{ fill: colorOf(bubble) }"
          class="transition-[fill] duration-800 ease-in-out motion-reduce:transition-none"
        />
      </g>
    </svg>
  </div>
</template>

<!-- Tailwind has no classes for custom animations, so they are written here.
     "scoped" means these styles only work inside this component -->
<style scoped>
/* Change these two values to make the drift faster or calmer */
.bubble {
  --bubble-drift-time: 17s;
  --bubble-distance: 6px;
}

/* ---- Drifting bubbles ----
   Every bubble drifts from its own place a few pixels away and back again (alternate), with soft easing.
   Each bubble gets its own speed and direction, and a negative delay so it is already halfway on page load.
   The drift keeps going while the bubbles flow to another look, so the movement never stops suddenly */

.bubble-1 {
  animation: bubble-drift-up-left calc(var(--bubble-drift-time) * 1.27) ease-in-out -7s infinite alternate;
}

.bubble-2 {
  animation: bubble-drift-down-left calc(var(--bubble-drift-time) * 1) ease-in-out -15s infinite alternate;
}

.bubble-3 {
  animation: bubble-drift-up-right calc(var(--bubble-drift-time) * 1.18) ease-in-out -3s infinite alternate;
}

.bubble-4 {
  animation: bubble-drift-up-left calc(var(--bubble-drift-time) * 0.9) ease-in-out -9s infinite alternate;
}

.bubble-5 {
  animation: bubble-drift-down-left calc(var(--bubble-drift-time) * 1.1) ease-in-out -5s infinite alternate;
}

.bubble-6 {
  animation: bubble-drift-up-right calc(var(--bubble-drift-time) * 0.86) ease-in-out -12s infinite alternate;
}

@keyframes bubble-drift-up-right {
  to {
    transform: translate(var(--bubble-distance), calc(var(--bubble-distance) * -0.7));
  }
}

@keyframes bubble-drift-up-left {
  to {
    transform: translate(calc(var(--bubble-distance) * -0.8), calc(var(--bubble-distance) * -1));
  }
}

@keyframes bubble-drift-down-left {
  to {
    transform: translate(calc(var(--bubble-distance) * -1), calc(var(--bubble-distance) * 0.6));
  }
}

/* People who turned on "reduce motion" on their phone or computer see the still design */
@media (prefers-reduced-motion: reduce) {
  .bubble {
    animation: none;
  }
}

/* The same for "Minder beweging" in Instellingen (the class on <html>). :global(...) makes the whole rule reach outside this component */
:global(.reduce-motion .bubble) {
  animation: none;
}

/* "Bewegende achtergrond" turned off in Instellingen: the bubbles stand still (see stillBubbles in the script) */
.still-bubbles .bubble {
  animation: none;
}
</style>
