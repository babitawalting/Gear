<!-- app/components/shared/ConfirmPopup.vue
     A popup in the middle of the screen that asks the user to confirm something, with two buttons:
     the main action (Primary, blue) and a way back (Cancel). Used for "Document verwijderen?", for leaving a page
     with unsaved changes (the back button in TopBar) and for closing the app on the home screen.
     It fades in while it grows a little from the middle, and fades out the same way when it closes.
     It is a native <dialog>: the browser gives us the blurred background, closing with Escape
     and keeping the keyboard focus inside the popup.
     Usage: <ConfirmPopup :open="isOpen" title="Document verwijderen?" message="..." confirm-label="Verwijderen"
                          @close="isOpen = false" @confirm="deleteDocument" /> -->
<script lang="ts">
// How long fading in and out takes, in milliseconds
const fadeDuration = 200;

export default defineComponent({
  props: {
    // True when the popup is shown. The parent decides when to open and close it
    open: { type: Boolean, default: false },
    // The question (h2) and the text under it, in Dutch
    title: { type: String, required: true },
    message: { type: String, required: true },
    // Optional: a plan or document title for the gap {title} in the message. It is cut off when it is too long
    // (TextWithTitle). Give the message without filling in the title: $t("vault.deleteMessage")
    messageTitle: { type: String, default: "" },
    // The texts of the two buttons, in Dutch
    confirmLabel: { type: String, required: true },
    cancelLabel: { type: String, default: "" },
  },
  // "close": the user chose not to ("Annuleren", Escape or a tap next to the popup)
  // "confirm": the user pressed the main button
  emits: ["close", "confirm"],
  // setup() is only used for Vue's useId: it makes ids that are the same on the server and in the browser,
  // so the dialog can point to its question and text (aria-labelledby, aria-describedby). There is no Options API version
  setup() {
    return { titleId: useId(), messageId: useId() };
  },
  watch: {
    // Runs every time the `open` prop changes
    open(isOpen: boolean) {
      if (isOpen) {
        this.fadeIn();
      } else {
        this.fadeOut();
      }
    },
  },
  // mounted() runs once, when the component is on the page. The popup could already be open then
  mounted() {
    if (this.open) {
      this.fadeIn();
    }
  },
  methods: {
    // People who turned on "reduce motion" on their phone or computer get the popup straight away
    prefersReducedMotion(): boolean {
      // prefersReducedMotion (app/utils/motion.ts): the system setting or "Minder beweging" in Instellingen
      return prefersReducedMotion();
    },
    // Opens the real <dialog>: it grows from 95% to its own size while it fades in.
    // element.animate() is built into the browser (the Web Animations API). "::backdrop" is the blurred background
    fadeIn() {
      const dialog = this.$refs.dialog as HTMLDialogElement;
      if (dialog.open) return;
      dialog.showModal();
      if (this.prefersReducedMotion()) return;
      dialog.animate(
        [
          { opacity: 0, transform: "scale(0.95)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        { duration: fadeDuration, easing: "ease-out" },
      );
      dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: fadeDuration, pseudoElement: "::backdrop" });
    },
    // Fades the popup out (and shrinks it a little), then closes the <dialog>
    async fadeOut() {
      const dialog = this.$refs.dialog as HTMLDialogElement;
      if (!dialog.open) return;
      if (!this.prefersReducedMotion()) {
        const fade = dialog.animate(
          [
            { opacity: 1, transform: "scale(1)" },
            { opacity: 0, transform: "scale(0.95)" },
          ],
          // "forwards": stay invisible after the animation, until the dialog is really closed
          { duration: fadeDuration, easing: "ease-in", fill: "forwards" },
        );
        dialog.animate([{ opacity: 1 }, { opacity: 0 }], { duration: fadeDuration, pseudoElement: "::backdrop", fill: "forwards" });
        // .finished is a promise that is ready when the animation ends. await waits for it
        await fade.finished.catch(() => {});
      }
      // The popup could have been opened again while it was fading out
      if (this.open) return;
      dialog.close();
      dialog.getAnimations().forEach((animation) => animation.cancel());
    },
    // Escape: the browser wants to close the dialog itself. We stop that and ask the parent to close it, so it fades out
    handleCancel(event: Event) {
      event.preventDefault();
      this.$emit("close");
    },
  },
});
</script>

<template>
  <!-- m-auto + inset-0: the browser centers the dialog on the screen.
       w-[calc(100%-48px)] max-w-[354px]: 24px space on both sides, never wider than the page column minus its margins.
       A click on `self` is a click on the blurred background (the dialog itself has no padding) -->
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    :aria-describedby="messageId"
    class="fixed inset-0 m-auto h-fit w-[calc(100%-48px)] max-w-[354px] rounded-xl border border-sand bg-white p-0 shadow-lg shadow-navy/15 backdrop:bg-white/40 backdrop:backdrop-blur-sm"
    @click.self="$emit('close')"
    @cancel="handleCancel"
  >
    <div class="flex flex-col p-6">
      <h2 :id="titleId" class="text-[26px] leading-8 font-semibold text-navy">{{ title }}</h2>
      <!-- aria-describedby on the dialog: screen readers read this text together with the question -->
      <!-- data-scroll-host: holding or hovering the text shows the whole title (TextWithTitle) -->
      <p :id="messageId" data-scroll-host class="mt-1 text-sm leading-5 font-normal text-grey">
        <TextWithTitle :text="message" :title="messageTitle" />
      </p>

      <!-- flex-wrap: when both buttons don't fit next to each other (small phones), the second one goes under the first.
           Both then fill the whole width, because they have flex-1 -->
      <div class="mt-6 flex flex-wrap gap-4">
        <CancelButton :label="cancelLabel || $t('common.cancel')" @click="$emit('close')" />
        <PrimaryButton :label="confirmLabel" @click="$emit('confirm')" />
      </div>
    </div>
  </dialog>
</template>
