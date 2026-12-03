<!-- app/components/shared/ProgressBar.vue
     A progress bar with the percentage in front of it. It is used in the plan card (small) and on the plan detail screen (large).
     Both show the progress of the same plan, so the page gives both the same `progress`.
     When the progress changes (for example a document is added on the plan page), the bar does not jump: it grows or
     shrinks smoothly to the new value, and the percentage counts along with it.
     Usage: <ProgressBar :progress="25" label="Voortgang Rijbewijs BE" />
            <ProgressBar :progress="25" size="large" label="Voortgang Rijbewijs BE" /> -->
<script lang="ts">
// How long the bar takes to move to a new value, in milliseconds. The same as the other movements in the app
const moveDuration = 600;

export default defineComponent({
  props: {
    // Percentage completed, from 0 to 100
    progress: { type: Number, default: 0 },
    // "small" (4px high bar of 100px, for the plan card) or "large" (12px high bar that fills the width)
    size: { type: String, default: "small" },
    // The text for screen readers, in Dutch, for example "Voortgang Rijbewijs BE"
    label: { type: String, default: "" },
  },
  data() {
    return {
      // The percentage that is shown right now. While the bar moves, it counts from the old to the new value
      shownProgress: Math.min(100, Math.max(0, this.progress)),
      // The number of the running animation frame (requestAnimationFrame), so it can be stopped
      frame: 0,
    };
  },
  computed: {
    // Keeps the progress between 0 and 100, so the bar never breaks
    safeProgress(): number {
      return Math.min(100, Math.max(0, this.progress));
    },
    isLarge(): boolean {
      return this.size === "large";
    },
    // Green when the plan is complete (100%), ochre while it is still in progress.
    // Uses the shown value, so the bar only turns green when it has really reached the end
    fillClasses(): string {
      return this.shownProgress >= 100 ? "bg-green" : "bg-ochre";
    },
  },
  watch: {
    // The progress changed: move from the shown value to the new one
    safeProgress(newProgress: number) {
      this.moveTo(newProgress);
    },
  },
  // beforeUnmount() runs when the bar leaves the screen: stop the animation, so it doesn't keep running
  beforeUnmount() {
    cancelAnimationFrame(this.frame);
  },
  methods: {
    // Counts shownProgress from where it is now to `target`.
    // requestAnimationFrame asks the browser to run a function right before it draws the next frame (about 60 times
    // a second). Every frame we calculate how far along the animation is and set the value for that moment.
    // The width of the bar uses the same value, so the bar and the number always move together
    moveTo(target: number) {
      cancelAnimationFrame(this.frame);
      // "Reduce motion" (system or Instellingen): show the new value straight away
      if (prefersReducedMotion()) {
        this.shownProgress = target;
        return;
      }
      const from = this.shownProgress;
      const startTime = performance.now();
      const step = (now: number) => {
        // 0 at the start, 1 at the end
        const done = Math.min(1, (now - startTime) / moveDuration);
        // Ease-out: fast at the start, slow at the end, so the bar lands softly
        const eased = 1 - Math.pow(1 - done, 3);
        this.shownProgress = from + (target - from) * eased;
        if (done < 1) this.frame = requestAnimationFrame(step);
      };
      this.frame = requestAnimationFrame(step);
    },
  },
});
</script>

<template>
  <div class="flex items-center" :class="isLarge ? 'gap-3' : 'gap-2'">
    <!-- The small percentage is 10px (0.625rem, so it grows with "Tekstgrootte"), as in the plans overview design. Its box is 30px wide, exactly as wide as "100%" at 10px,
         so the bar starts 38px after the start of the text (30px + the 8px gap), as in the design. All the bars on the plan cards
         start at the same place, also for "0%" or "50%". (At 14px "100%" was 42px wide: wider than its box, so it touched the bar.)
         tabular-nums: all digits are equally wide, so the text doesn't wobble while it counts -->
    <span
      class="shrink-0 font-normal tabular-nums"
      :class="isLarge ? 'text-xs leading-4 text-navy' : 'w-7.5 text-[0.625rem] leading-4 text-grey'"
    >{{ Math.round(shownProgress) }}%</span>
    <!-- role="progressbar" tells screen readers what this bar shows. They get the final value straight away -->
    <div
      role="progressbar"
      :aria-valuenow="safeProgress"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-label="label || $t('progress.label')"
      class="rounded-full"
      :class="isLarge ? 'h-3 flex-1 bg-white' : 'h-1 w-25 bg-sand'"
    >
      <!-- The empty part (the track) is white on the plan page, which has a coloured background. On the plan card, which is white itself,
           a white track would be invisible, so the small bar has a sand coloured track (the same colour as the border of the card).
           Tailwind can't make a class for every percentage, so the width is set with style.
           The fill is ochre while the plan is not finished and green when it is done (the percentage next to it says the same in text).
           transition-colors: the change from ochre to green fades instead of switching at once -->
      <div
        class="h-full rounded-full transition-colors duration-300 motion-reduce:transition-none"
        :class="fillClasses"
        :style="{ width: `${shownProgress}%` }"
      />
    </div>
  </div>
</template>
