<!-- app/components/shared/TextWithTitle.vue
     A sentence with the title of a plan or document in it, for example: Het plan "Rijbewijs BE" is gedeeld.
     Titles have no character limit, so a very long title would make a popup, drawer or message huge.
     This component cuts the title off at one line with "…", like on the cards. Holding a finger on it (or hovering
     with the mouse) slides it to its end, the same as ScrollingTitle on the cards.

     `text` is the sentence with the gap {title} still in it: call $t without the title, $t("toasts.planSharedText"),
     and give the title separately.
     Usage: <TextWithTitle :text="$t('toasts.planSharedText')" :title="plan.title" />
     Without a title (or without {title} in the sentence) it simply shows the text. -->
<script lang="ts">
// A quote mark right before the gap, for example the " in: met "{title}"
const quoteBefore = /["“‘']$/;
// A quote mark right after the gap, with a punctuation mark after it, for example "? or ". or just "
const quoteAfter = /^["”’']?[?.!,:;]?/;

export default defineComponent({
  props: {
    // The sentence, with {title} where the title goes
    text: { type: String, required: true },
    // The title that goes in the gap
    title: { type: String, default: "" },
  },
  computed: {
    // The sentence in two parts: the text before the gap and the text after it.
    // split() cuts the text at "{title}": "Het plan {title} is gedeeld." becomes ["Het plan ", " is gedeeld."]
    parts(): string[] {
      return this.text.split("{title}");
    },
    hasTitle(): boolean {
      return this.title !== "" && this.parts.length > 1;
    },
    // The quote marks around the title stay on the same line as the title (otherwise a long title pushes the
    // closing quote to a line of its own). So they are taken out of the text before and after the gap
    openQuote(): string {
      return this.parts[0]?.match(quoteBefore)?.[0] ?? "";
    },
    closeQuote(): string {
      return this.parts[1]?.match(quoteAfter)?.[0] ?? "";
    },
    textBefore(): string {
      return this.parts[0]!.slice(0, this.parts[0]!.length - this.openQuote.length);
    },
    textAfter(): string {
      return this.parts.slice(1).join(this.title).slice(this.closeQuote.length);
    },
  },
});
</script>

<template>
  <!-- The text before the gap, the title with its quote marks, and the rest of the text.
       inline-flex keeps the quotes and the title together on one line. max-w-full: the group is never wider than the
       line, so the title (min-w-0, it may shrink) is cut off and the quotes stay visible -->
  <span v-if="hasTitle">{{ textBefore }}<span class="inline-flex max-w-full align-bottom whitespace-nowrap">{{ openQuote }}<ScrollingTitle :text="title" inline />{{ closeQuote }}</span>{{ textAfter }}</span>
  <span v-else>{{ text }}</span>
</template>
