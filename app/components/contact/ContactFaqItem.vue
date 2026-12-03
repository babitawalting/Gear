<!-- app/components/contact/ContactFaqItem.vue
     One question on the "Veelgestelde vragen" page: a card with the question and a chevron. Tapping the card opens it
     and the answer slides open underneath; tapping it again closes it. The chevron turns to show the card is open.
     It has the same card style as StepCard (white, sand border, 12px corners, the whole header is one button).
     The parent decides which card is open, so this component only shows it and says when it is tapped.
     Usage: <ContactFaqItem item-id="new-plan" question="Hoe start ik een nieuw plan?" answer="Tik op ..." :is-open="isOpen" @toggle="isOpen = !isOpen" /> -->
<script lang="ts">
export default defineComponent({
  props: {
    // A short name that is unique on the page, for example "new-plan". It makes the id of the answer
    itemId: { type: String, required: true },
    // The question, in Dutch
    question: { type: String, required: true },
    // The answer, in Dutch
    answer: { type: String, required: true },
    // True when the answer is shown
    isOpen: { type: Boolean, default: false },
  },
  // Tells the parent that the card was tapped
  emits: ["toggle"],
  computed: {
    // The id of the answer, so the button can say which part it opens (aria-controls).
    // It is made from itemId, so the server and the browser give it the same id (a counter like Vue's $.uid can differ
    // between the two, and then Vue warns about a hydration mismatch)
    answerId(): string {
      return `faq-answer-${this.itemId}`;
    },
  },
});
</script>

<template>
  <section class="w-full rounded-xl border border-sand bg-white">
    <!-- The whole question is one button, so the whole card is tappable and it works with the keyboard.
         aria-expanded tells screen readers if the answer is open -->
    <h2>
      <button
        type="button"
        :aria-expanded="isOpen"
        :aria-controls="answerId"
        class="flex min-h-11 w-full items-center gap-3 rounded-xl py-4 pr-4 pl-5 text-left focus-visible:outline-2 focus-visible:outline-blue"
        @click="$emit('toggle')"
      >
        <span class="min-w-0 flex-1 text-sm leading-5 font-semibold text-navy">{{ question }}</span>
        <!-- The chevron points down while closed (rotate-90) and turns to point up when open (-rotate-90).
             transition-transform makes it turn smoothly; motion-reduce: no turning when the user asks for less movement -->
        <IconDisplay
          name="chevron-right"
          class="size-4 shrink-0 text-blue transition-transform duration-300 ease-out motion-reduce:transition-none"
          :class="isOpen ? '-rotate-90' : 'rotate-90'"
        />
      </button>
    </h2>

    <!-- The answer slides open: a grid row that grows from 0fr (no height) to 1fr (its full height).
         CSS can't animate height: auto, but it can animate this, so the card grows smoothly to exactly the right size.
         inert: while closed, the answer can't be focused and screen readers skip it -->
    <div
      :id="answerId"
      class="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
      :class="isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
      :inert="!isOpen"
    >
      <!-- overflow-hidden + min-h-0: the text is hidden while the row is smaller than the text -->
      <div class="min-h-0 overflow-hidden">
        <p
          class="pr-4 pb-4 pl-5 text-sm leading-5 font-normal text-grey transition-opacity duration-300 ease-out motion-reduce:transition-none"
          :class="isOpen ? 'opacity-100' : 'opacity-0'"
        >
          {{ answer }}
        </p>
      </div>
    </div>
  </section>
</template>
