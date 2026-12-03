<!-- app/components/shared/ScrollingTitle.vue
     A title on one line that never breaks the design of its card, however long it is.
     Titles have no character limit (the user can type as much as they want), so a long title is cut off with "…".
     To read the whole title, the user holds a finger on the card (phone) or moves the mouse over it (computer):
     after a short moment the title slides to the left until its end is visible. When the finger or the mouse leaves,
     it slides back. A keyboard user gets the same when the card has focus.
     A title that fits does nothing.
     Screen readers always read the whole title, also when it is cut off on the screen.

     Usage: put data-scroll-host on the card (the element the user holds or hovers), and the title inside it:
            <article data-scroll-host>
              <h2><ScrollingTitle :text="plan.title" /></h2>
            </article>
     Without data-scroll-host, only the title itself reacts.
     With `inline` the title sits inside a sentence and is at most one line wide (used by TextWithTitle). -->
<script lang="ts">
// How long the user has to hold or hover before the title starts to move, in milliseconds.
// A normal tap is shorter, so tapping a card to open it does not start the movement
const startDelay = 350;
// The speed of the movement: 45 pixels per second is slow enough to read along
const pixelsPerSecond = 45;
// How long sliding back takes
const returnDuration = 300;
// A hold that is longer than this is "reading", not "tapping": the tap that comes after it does not open the card
const holdTime = 500;

export default defineComponent({
  props: {
    // The full title
    text: { type: String, required: true },
    // True: the title is part of a sentence (inline-block) instead of a line of its own (block)
    inline: { type: Boolean, default: false },
  },
  data() {
    return {
      // How many pixels of the title are cut off at the end. 0 means it fits
      hiddenWidth: 0,
      // True while the title is moved to the left (or on its way there)
      isScrolled: false,
      // True while it slides back. The "…" only comes back when the title is at its start again
      isReturning: false,
      // The timer that starts the movement after startDelay
      startTimer: undefined as ReturnType<typeof setTimeout> | undefined,
      // When the finger went down, to know if it was a hold or a tap
      pressStart: 0,
      // The card that reacts to holding and hovering (see mounted)
      host: null as HTMLElement | null,
      // Watches the size of the title, so hiddenWidth is right after a resize, a new text size or another language
      resizeObserver: null as ResizeObserver | null,
    };
  },
  computed: {
    // The style of the moving text. transform only changes how the text is drawn, so the card does not change size
    movingStyle(): Record<string, string> {
      if (!this.isScrolled) {
        return {
          transform: "translateX(0)",
          transition: this.isReturning ? `transform ${returnDuration}ms ease-out` : "none",
        };
      }
      // The longer the hidden part, the longer the movement takes, so the speed is always the same
      const duration = Math.round((this.hiddenWidth / pixelsPerSecond) * 1000);
      return {
        transform: `translateX(-${this.hiddenWidth}px)`,
        transition: `transform ${duration}ms linear`,
      };
    },
  },
  watch: {
    // A new title (for example after renaming the plan) has another length
    text() {
      this.$nextTick(() => this.measure());
    },
  },
  // mounted() runs once, when the title is on the screen. Measuring and listening only works in the browser
  mounted() {
    this.measure();
    this.resizeObserver = new ResizeObserver(() => this.measure());
    this.resizeObserver.observe(this.$el as HTMLElement);

    // The card around the title. closest() walks up from the title to the first element with data-scroll-host
    const title = this.$el as HTMLElement;
    this.host = title.closest<HTMLElement>("[data-scroll-host]") ?? title;
    this.host.addEventListener("pointerenter", this.onPointerEnter);
    this.host.addEventListener("pointerleave", this.stop);
    this.host.addEventListener("pointerdown", this.onPointerDown);
    this.host.addEventListener("pointerup", this.onPointerUp);
    // pointercancel: the browser took over the finger, for example because the user started scrolling the page
    this.host.addEventListener("pointercancel", this.stop);
    this.host.addEventListener("focusin", this.onFocusIn);
    this.host.addEventListener("focusout", this.stop);
    // Holding a finger on a link normally opens the phone's link menu. That would stop the movement, so it is
    // turned off while the title is cut off
    this.host.addEventListener("contextmenu", this.onContextMenu);
    // capture: true sees the click before the link does, so a hold can stop the link from opening
    this.host.addEventListener("click", this.onClick, { capture: true });
  },
  // beforeUnmount() runs when the title leaves the screen: stop listening, so nothing keeps running in the background
  beforeUnmount() {
    clearTimeout(this.startTimer);
    this.resizeObserver?.disconnect();
    if (!this.host) return;
    this.host.removeEventListener("pointerenter", this.onPointerEnter);
    this.host.removeEventListener("pointerleave", this.stop);
    this.host.removeEventListener("pointerdown", this.onPointerDown);
    this.host.removeEventListener("pointerup", this.onPointerUp);
    this.host.removeEventListener("pointercancel", this.stop);
    this.host.removeEventListener("focusin", this.onFocusIn);
    this.host.removeEventListener("focusout", this.stop);
    this.host.removeEventListener("contextmenu", this.onContextMenu);
    this.host.removeEventListener("click", this.onClick, { capture: true });
  },
  methods: {
    // scrollWidth is the width of the whole text, clientWidth the part that is visible
    measure() {
      const box = this.$el as HTMLElement;
      const text = this.$refs.text as HTMLElement | undefined;
      if (!text) return;
      this.hiddenWidth = Math.max(0, Math.ceil(text.scrollWidth - box.clientWidth));
    },
    // Starts the movement after a short wait. Nothing happens when the title fits
    start() {
      clearTimeout(this.startTimer);
      if (this.hiddenWidth === 0 || this.isScrolled) return;
      this.startTimer = setTimeout(() => {
        // With "reduce motion" the end of the title is shown straight away (movingStyle gets no transition)
        this.isReturning = false;
        this.isScrolled = true;
      }, prefersReducedMotion() ? 0 : startDelay);
    },
    // Slides the title back to its start
    stop() {
      clearTimeout(this.startTimer);
      if (!this.isScrolled) return;
      this.isScrolled = false;
      this.isReturning = !prefersReducedMotion();
    },
    // transitionend fires when the movement is finished. After sliding back, the "…" can be shown again
    onTransitionEnd() {
      if (!this.isScrolled) this.isReturning = false;
    },
    // A mouse moves over the card. Fingers also send pointerenter, but for them the hold below is used
    onPointerEnter(event: PointerEvent) {
      if (event.pointerType === "mouse") this.start();
    },
    onPointerDown(event: PointerEvent) {
      if (event.pointerType === "mouse") return;
      this.pressStart = Date.now();
      this.start();
    },
    // The finger is lifted: the title slides back. (A mouse keeps it scrolled until it leaves the card)
    onPointerUp(event: PointerEvent) {
      if (event.pointerType !== "mouse") this.stop();
    },
    // Keyboard focus on the card (Tab): show the whole title. :focus-visible is only true for keyboard focus,
    // so tapping with a finger does not count twice
    onFocusIn(event: FocusEvent) {
      if ((event.target as HTMLElement).matches(":focus-visible")) this.start();
    },
    onContextMenu(event: Event) {
      if (this.hiddenWidth > 0) event.preventDefault();
    },
    // A finger that was held down to read the title should not open the card when it is lifted
    onClick(event: MouseEvent) {
      const wasHold = this.pressStart > 0 && Date.now() - this.pressStart > holdTime;
      this.pressStart = 0;
      if (wasHold && this.hiddenWidth > 0) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
  },
});
</script>

<template>
  <!-- The outer span is the visible window (overflow-hidden), the inner span is the whole title that moves inside it.
       While the title is at its start, the inner span cuts itself off with "…" (text-ellipsis). While it moves,
       the "…" is turned off (overflow-visible), so the hidden letters can come into view.
       select-none and the touch-callout class: holding a finger on the title does not select the text -->
  <!-- inline: inline-block as wide as the title, but never wider than the line (max-w-full).
       align-bottom keeps it on the same line height as the words around it -->
  <span
    class="min-w-0 overflow-hidden select-none [-webkit-touch-callout:none]"
    :class="inline ? 'inline-block max-w-full align-bottom' : 'block'"
  >
    <span
      ref="text"
      class="block whitespace-nowrap"
      :class="isScrolled || isReturning ? 'overflow-visible' : 'overflow-hidden text-ellipsis'"
      :style="movingStyle"
      @transitionend="onTransitionEnd"
    >{{ text }}</span>
  </span>
</template>
