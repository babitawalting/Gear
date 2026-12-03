<!-- app/components/shared/BottomSheet.vue
     The drawer that slides up from the bottom of the screen. Every drawer of the app is built with it, so they all look
     and work the same (the design of "Bewijs toevoegen" in a plan step):
     - it slides up when it opens and slides down when it closes
     - the small bar at the top shows it can be swiped down; a swipe down, a tap next to it or Escape closes it
     - it is at most 2/3 of the screen high. With `fixed-height` it is always exactly that high, so it doesn't grow or
       shrink while the user filters or searches
     It is a native <dialog>: the browser gives us the blurred background and keeps the keyboard focus inside.
     Slots (places where the parent puts its own content):
     - top:     under the title, stays in place (for example a search field and filters)
     - default: the main content; it scrolls when it doesn't fit
     - footer:  at the bottom, always visible (for example the main button)
     Usage:
     <BottomSheet :open="isOpen" title="Bewijs toevoegen" subtitle="Kies documenten uit uw kluis" fixed-height @close="isOpen = false">
       <template #top><SearchBar v-model="search" placeholder="Zoeken" /></template>
       <ul>...</ul>
       <template #footer><PrimaryButton label="Toevoegen" @click="add" /></template>
     </BottomSheet> -->
<script lang="ts">
// How long sliding in and out takes, in milliseconds
const slideDuration = 300;

export default defineComponent({
  props: {
    // True when the drawer is shown. The parent decides when to open and close it
    open: { type: Boolean, default: false },
    // The title (h2) and the grey line under it, in Dutch
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    // Optional: a plan or document title for the gap {title} in the subtitle. It is cut off when it is too long
    // (TextWithTitle). Give the subtitle without filling in the title: $t("plans.optionsQuestion")
    subtitleTitle: { type: String, default: "" },
    // True: always 2/3 of the screen high (for drawers with filters or a search field). False: as high as its content
    fixedHeight: { type: Boolean, default: false },
  },
  // "close": the user wants to close the drawer (swipe down, a tap next to it or Escape)
  emits: ["close"],
  // setup() is only used for Vue's useId: it makes an id that is the same on the server and in the browser,
  // so the dialog can point to its title (aria-labelledby). There is no Options API version of it
  setup() {
    return { titleId: useId() };
  },
  data() {
    return {
      // For swiping the drawer down. isPressing: a finger (or mouse button) is down on the drawer.
      // isDragging: it moved far enough down, so the drawer moves with it
      isPressing: false,
      isDragging: false,
      // Where the finger (or mouse) was when the drag started, in pixels from the top of the screen
      dragStartY: 0,
      // How far the drawer is dragged down right now, in pixels
      dragOffset: 0,
      // True when the content is longer than its space, so it can scroll (see measureContent)
      isContentScrollable: false,
    };
  },
  watch: {
    // Runs every time the `open` prop changes
    open(isOpen: boolean) {
      if (isOpen) {
        this.slideIn();
      } else {
        this.slideOut();
      }
    },
  },
  // mounted() runs once, when the component is on the page. The drawer could already be open then
  mounted() {
    if (this.open) {
      this.slideIn();
    }
  },
  // updated() runs after Vue changed the content (for example after searching): measure the content again
  updated() {
    this.measureContent();
  },
  methods: {
    // Opens the real <dialog> and lets it slide up from below the screen while the background fades in.
    // element.animate() is built into the browser (the Web Animations API). "::backdrop" is the blurred background
    slideIn() {
      const dialog = this.$refs.dialog as HTMLDialogElement;
      if (dialog.open) return;
      this.dragOffset = 0;
      dialog.showModal();
      this.measureContent();
      if (this.prefersReducedMotion()) return;
      dialog.animate([{ transform: "translateY(100%)" }, { transform: "translateY(0)" }], {
        duration: slideDuration,
        easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      });
      dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: slideDuration, pseudoElement: "::backdrop" });
    },
    // Lets the drawer slide down out of the screen (from where it is now, also halfway a swipe), then closes the <dialog>
    async slideOut() {
      const dialog = this.$refs.dialog as HTMLDialogElement;
      if (!dialog.open) return;
      if (!this.prefersReducedMotion()) {
        const from = `translateY(${this.dragOffset}px)`;
        const slide = dialog.animate([{ transform: from }, { transform: "translateY(100%)" }], {
          duration: slideDuration * 0.8,
          easing: "ease-in",
          // "forwards": stay below the screen after the animation, until the dialog is really closed
          fill: "forwards",
        });
        dialog.animate([{ opacity: 1 }, { opacity: 0 }], { duration: slideDuration * 0.8, pseudoElement: "::backdrop", fill: "forwards" });
        // .finished is a promise that is ready when the animation ends. await waits for it
        await slide.finished.catch(() => {});
      }
      // The drawer could have been opened again while it was sliding out
      if (this.open) return;
      dialog.close();
      // Remove the finished animations, so the next time it opens it starts clean
      dialog.getAnimations({ subtree: false }).forEach((animation) => animation.cancel());
      this.dragOffset = 0;
    },
    // People who turned on "reduce motion" on their phone or computer get the drawer straight away
    prefersReducedMotion(): boolean {
      // prefersReducedMotion (app/utils/motion.ts): the system setting or "Minder beweging" in Instellingen
      return prefersReducedMotion();
    },
    // Escape: the browser wants to close the dialog itself. We stop that (preventDefault) and ask the parent to close it,
    // so it slides out like with a swipe
    handleCancel(event: Event) {
      event.preventDefault();
      this.$emit("close");
    },
    // Swiping down. Pointer events work for both a finger and a mouse.
    // The whole drawer can be swiped, not only the top. A swipe only starts after the finger moved 10px down,
    // so a normal tap on a row or a button still works
    startDrag(event: PointerEvent) {
      const target = event.target as HTMLElement;
      const content = this.$refs.content as HTMLElement;
      // Not in a text field (there the mouse selects text), and not in the content while it is scrolled down
      // (then swiping down scrolls the content back up first)
      if (target.closest("input, textarea") || (content.contains(target) && content.scrollTop > 0)) return;
      this.isPressing = true;
      this.dragStartY = event.clientY;
    },
    moveDrag(event: PointerEvent) {
      if (!this.isPressing) return;
      const distance = event.clientY - this.dragStartY;
      if (!this.isDragging && distance > 10) {
        this.isDragging = true;
        // Keeps sending the moves to the drawer, also when the finger leaves it. Because the drawer takes over the finger,
        // letting go does not count as a tap on the row or button under it
        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
      }
      // Only downwards: dragging up does nothing (Math.max keeps it at 0 or more)
      if (this.isDragging) {
        this.dragOffset = Math.max(0, distance);
      }
    },
    endDrag() {
      this.isPressing = false;
      if (!this.isDragging) return;
      this.isDragging = false;
      // Dragged far enough (more than 100px): close the drawer (it slides out from where the finger left it).
      // Otherwise it slides back up
      if (this.dragOffset > 100) {
        this.$emit("close");
      } else {
        this.dragOffset = 0;
      }
    },
    // Checks if the content can scroll. $nextTick waits until Vue has updated the page.
    // Content that can scroll lets the finger scroll it (touch-pan-y), short content lets the finger swipe the drawer
    measureContent() {
      this.$nextTick(() => {
        const content = this.$refs.content as HTMLElement | undefined;
        if (content) {
          this.isContentScrollable = content.scrollHeight > content.clientHeight;
        }
      });
    },
  },
});
</script>

<template>
  <!-- The dialog itself has no padding, so a click on `self` can only be a click on the blurred background.
       mx-auto + max-w-[402px]: the drawer is only as wide as the page column, like a phone screen.
       While the user swipes, transform follows the finger. Without a finger it moves back with a short transition -->
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    class="fixed inset-x-0 top-auto bottom-0 mx-auto mb-0 w-full max-w-[402px] rounded-t-3xl border border-b-0 border-sand bg-white p-0 backdrop:bg-white/40 backdrop:backdrop-blur-sm"
    :class="isDragging ? '' : 'transition-transform duration-200'"
    :style="{ transform: `translateY(${dragOffset}px)` }"
    @click.self="$emit('close')"
    @cancel="handleCancel"
  >
    <!-- At most (or with fixed-height exactly) 2/3 of the screen high. dvh = the visible height on a phone.
         Only the middle part scrolls: the title, the top slot and the footer stay in place -->
    <div
      class="flex flex-col px-6 pt-3 pb-7 select-none"
      :class="fixedHeight ? 'h-[calc(100dvh*2/3)]' : 'max-h-[calc(100dvh*2/3)]'"
      @pointerdown="startDrag"
      @pointermove="moveDrag"
      @pointerup="endDrag"
      @pointercancel="endDrag"
    >
      <!-- touch-none (here and on the other parts) stops the browser from scrolling the page while the user swipes the drawer -->
      <div class="shrink-0 touch-none pb-1">
        <!-- The small bar shows that the drawer can be swiped. aria-hidden: screen reader users close with Escape -->
        <div aria-hidden="true" class="mx-auto h-1 w-10 rounded-full bg-grey" />
        <h2 :id="titleId" class="mt-3.5 text-[26px] leading-8 font-semibold text-navy">{{ title }}</h2>
        <!-- data-scroll-host: holding or hovering the line shows the whole title (TextWithTitle) -->
        <p v-if="subtitle" data-scroll-host class="text-sm leading-5 font-normal text-grey">
          <TextWithTitle :text="subtitle" :title="subtitleTitle" />
        </p>
      </div>

      <!-- $slots.top: only drawn when the parent gave something for the top slot.
           touch-pan-x: the finger can still scroll a filter row sideways, a swipe down moves the drawer -->
      <div v-if="$slots.top" class="mt-5 flex shrink-0 touch-pan-x flex-col gap-4">
        <slot name="top" />
      </div>

      <!-- The scroll area: min-h-0 + flex-1 let it shrink to the space that is left, overflow-y-auto makes it scroll.
           px-1/-mx-1 and pt-1 give the focus outline of a row room, so the scroll area doesn't cut it off.
           [scrollbar-width:none] hides the scrollbar (swiping and the mouse wheel still work) -->
      <div
        ref="content"
        class="-mx-1 mt-4 min-h-0 flex-1 overflow-y-auto px-1 pt-1 pb-4 [scrollbar-width:none]"
        :class="isContentScrollable ? 'touch-pan-y' : 'touch-none'"
      >
        <slot />
      </div>

      <!-- The bottom part, always visible -->
      <div v-if="$slots.footer" class="flex shrink-0 touch-none flex-col gap-4 pt-4">
        <slot name="footer" />
      </div>
    </div>
  </dialog>
</template>
