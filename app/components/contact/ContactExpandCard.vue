<!-- app/components/contact/ContactExpandCard.vue
     A contact option on the Contact page that opens in place, for example "Stuur een bericht" or "Telefoon".
     Closed it looks exactly like BannerArrow (blue icon square, title, description, arrow), so it sits naturally next to
     the "Veelgestelde vragen" banner. Tapping it slides the content (the slot) open underneath, and the arrow turns to
     point down. Tapping it again closes it.
     The page decides which card is open (only one at a time), so this component only shows it and says when it is tapped.
     Usage: <ContactExpandCard card-id="phone" icon="phone" title="Telefoon" description="Op werkdagen van 09:00 tot 20:00"
              :is-open="openCard === 'phone'" @toggle="toggleCard('phone')">
              ...content...
            </ContactExpandCard> -->
<script lang="ts">
export default defineComponent({
  props: {
    // A short name that is unique on the page, for example "phone". It makes the id of the content
    cardId: { type: String, required: true },
    // Name of the icon in the blue square, see app/utils/icons.ts
    icon: { type: String, required: true },
    // The title of the card, in Dutch
    title: { type: String, required: true },
    // The line under the title, in Dutch
    description: { type: String, required: true },
    // True when the content is shown
    isOpen: { type: Boolean, default: false },
  },
  // Tells the page that the card was tapped
  emits: ["toggle"],
  computed: {
    // The id of the content, so the button can say which part it opens (aria-controls).
    // It is made from cardId, so the server and the browser give it the same id (a counter like Vue's $.uid can differ
    // between the two, and then Vue warns about a hydration mismatch)
    contentId(): string {
      return `contact-card-${this.cardId}`;
    },
  },
});
</script>

<template>
  <section class="w-full rounded-xl border border-sand bg-white">
    <!-- The header is one button with the same layout and sizes as BannerArrow, so the whole card is tappable.
         aria-expanded tells screen readers if the card is open -->
    <h2>
      <button
        type="button"
        :aria-expanded="isOpen"
        :aria-controls="contentId"
        class="flex w-full items-center gap-3 rounded-xl p-2.5 pr-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        @click="$emit('toggle')"
      >
        <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue text-white">
          <IconDisplay :name="icon" class="size-6" />
        </span>
        <span class="flex min-w-0 flex-1 flex-col">
          <span class="text-sm leading-5 font-semibold text-navy">{{ title }}</span>
          <span class="text-xs leading-4 font-normal text-grey">{{ description }}</span>
        </span>
        <!-- The same arrow as BannerArrow. Open, it turns a quarter (rotate-90) to point down at the content.
             motion-reduce: no turning when the user asks for less movement -->
        <IconDisplay
          name="arrow-right"
          class="size-6 shrink-0 text-blue transition-transform duration-300 ease-out motion-reduce:transition-none"
          :class="isOpen ? 'rotate-90' : ''"
        />
      </button>
    </h2>

    <!-- The content slides open: a grid row that grows from 0fr (no height) to 1fr (its full height), the same way as
         the questions on the Veelgestelde vragen page (ContactFaqItem). inert: while closed, the fields can't be
         focused and screen readers skip them -->
    <div
      :id="contentId"
      class="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
      :class="isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
      :inert="!isOpen"
    >
      <!-- overflow-hidden + min-h-0: the content is hidden while the row is smaller than the content -->
      <div class="min-h-0 overflow-hidden">
        <!-- A sand line separates the header from the content, as the rows on Profielinformatie -->
        <div
          class="mx-4 border-t border-sand pt-4 pb-4 transition-opacity duration-300 ease-out motion-reduce:transition-none"
          :class="isOpen ? 'opacity-100' : 'opacity-0'"
        >
          <slot />
        </div>
      </div>
    </div>
  </section>
</template>
