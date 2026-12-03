<!-- app/components/profile/ProfileReplySheet.vue
     The drawer for "Beantwoorden" on the message screen: a text box to write a reply, "Annuleren" and "Versturen".
     It only collects the text. The page decides what happens with it (save it, show it, show the toast).
     Closing the drawer without sending keeps the text, so the user can continue later. After sending it is empty again.
     Usage: <ProfileReplySheet :open="isReplyOpen" recipient="Ben Kampen" company="Scaleway" @close="isReplyOpen = false" @send="sendReply" /> -->
<script lang="ts">
export default defineComponent({
  props: {
    // True when the drawer is shown. The parent decides when to open and close it
    open: { type: Boolean, default: false },
    // Who the reply goes to, shown under the title: "Aan Ben Kampen van Scaleway"
    recipient: { type: String, required: true },
    company: { type: String, required: true },
  },
  // "close": the user cancelled or swiped the drawer away. "send": the user pressed "Versturen", with the text
  emits: ["close", "send"],
  data() {
    return {
      // What the user typed
      text: "",
    };
  },
  computed: {
    // "Versturen" can only be used when there is more than spaces in the box
    canSend(): boolean {
      return this.text.trim() !== "";
    },
  },
  methods: {
    send() {
      if (!this.canSend) return;
      this.$emit("send", this.text.trim());
      this.text = "";
    },
  },
});
</script>

<template>
  <BottomSheet
    :open="open"
    :title="$t('messages.reply')"
    :subtitle="$t('messages.replyTo', { name: recipient, company })"
    @close="$emit('close')"
  >
    <!-- The shared text box of the notes, with its own label and hint text -->
    <NotesField v-model="text" :label="$t('messages.replyLabel')" :placeholder="$t('messages.replyPlaceholder')" />

    <template #footer>
      <!-- Cancel and Primary next to each other. "Versturen" stays grey (Disabled) while the box is empty -->
      <div class="flex gap-4">
        <CancelButton :label="$t('common.cancel')" @click="$emit('close')" />
        <PrimaryButton :label="$t('messages.send')" icon="share" :disabled="!canSend" @click="send" />
      </div>
    </template>
  </BottomSheet>
</template>
