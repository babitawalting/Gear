<!-- app/pages/profile/messages/[id].vue
     The screen of one message. The file name [id] makes it a page with a variable part: /profile/messages/1 opens this page
     with id "1" (Nuxt file-based routing). The message comes from the static example data in app/utils/profileMessages.ts.
     From the Figma design "Profiel bericht V3": the related plan, the sender and the message.
     "Beantwoorden" opens a drawer to write a reply (ProfileReplySheet). A sent reply is added to the same box as the
     message, so the whole conversation is in one place. When the conversation gets long, the box scrolls by itself
     instead of making the page longer, so the screen stays calm. -->
<script lang="ts">
// definePageMeta gives the page extra settings for the layout (Nuxt reads it before the page is shown).
// bottomNav: show the navigation bar.
// backTo: a message is part of Berichten, so the back button goes to the messages overview
definePageMeta({ bottomNav: true, backTo: "/profile/messages" });

export default defineComponent({
  // setup() is only used for Nuxt's useSeoMeta, which sets the page <title>.
  // The title is a function, so it changes by itself when the language changes (useNuxtApp() gives $t outside a template)
  setup() {
    const { $t } = useNuxtApp();
    useSeoMeta({ title: () => $t("pageTitles.message") });
  },
  data() {
    return {
      // The replies of the user to this message, oldest first. Loaded in mounted(), because they are saved in the browser
      replies: [] as ProfileMessageReply[],
      // True while the drawer "Beantwoorden" is open
      isReplyOpen: false,
      // True when the conversation is longer than the box, so the box can be scrolled (and gets keyboard focus for that)
      isConversationScrollable: false,
    };
  },
  computed: {
    // The message of this address: /profile/messages/1 gives the message with id "1". Undefined when it does not exist
    message(): ProfileMessage | undefined {
      return findProfileMessage(String(this.$route.params.id));
    },
  },
  // mounted() runs once, when the page is on the screen. Only there the browser storage with the replies can be read
  mounted() {
    if (!this.message) return;
    this.replies = loadMessageReplies(this.message.id);
    // With replies, the box opens at the newest one: that is where the conversation is now
    this.$nextTick(() => this.scrollToNewest());
  },
  methods: {
    // "3 dec 2026, 10:15", in the chosen language (formatReplyDate is in app/utils/profileMessages.ts)
    replyDate(reply: ProfileMessageReply): string {
      return formatReplyDate(reply.sentAt, this.$settings.state.language);
    },
    // Scrolls the box down to the newest reply. $nextTick waits until Vue has drawn the new reply first
    scrollToNewest() {
      const conversation = this.$refs.conversation as HTMLElement | undefined;
      if (!conversation) return;
      this.isConversationScrollable = conversation.scrollHeight > conversation.clientHeight;
      if (this.replies.length === 0) return;
      conversation.scrollTo({ top: conversation.scrollHeight, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    },
    // "Versturen" in the drawer: save the reply, show it in the box, close the drawer and confirm it with a toast
    sendReply(text: string) {
      if (!this.message) return;
      this.replies.push(addMessageReply(this.message.id, text));
      this.isReplyOpen = false;
      this.$nextTick(() => this.scrollToNewest());
      this.$toast.show({
        title: this.$t("toasts.messageSent"),
        message: this.$t("toasts.messageSentText", { name: this.message.senderName }),
      });
    },
  },
});
</script>

<template>
  <div class="flex flex-1 flex-col">
    <!-- One root element (Vue rule): it fills the height (flex-1), so the button below can sit at the bottom -->
    <div v-if="message" class="flex flex-1 flex-col gap-6 py-4">
      <PageHeader :title="$t('pageTitles.message')" :subtitle="message.subject" />

      <section class="flex flex-col gap-2" aria-labelledby="related-plan-title">
        <h2 id="related-plan-title" class="text-base leading-5 font-semibold text-navy">{{ $t("messages.relatedPlan") }}</h2>
        <ProfileRelatedPlanCard
          :title="message.relatedPlan.title"
          :icon="message.relatedPlan.icon"
          :progress="message.relatedPlan.progress"
        />
      </section>

      <div class="flex flex-col gap-3">
        <ProfileSenderCard
          :sender-name="message.senderName"
          :sender-initials="message.senderInitials"
          :company="message.senderCompany"
          :date-label="message.dateLabel"
          :date-iso="message.dateIso"
        />

        <!-- The whole conversation in one box: the message, then every reply under it, divided by a sand line.
             max-h-[45dvh] + overflow-y-auto: the box is never higher than about half the screen. A longer conversation
             scrolls inside the box (dvh = the visible height on a phone).
             role="region" + aria-label: screen readers can jump to the conversation. tabindex="0" when it scrolls,
             so keyboard users can reach it and scroll it with the arrow keys -->
        <div
          ref="conversation"
          role="region"
          :aria-label="$t('messages.conversation', { name: message.senderName })"
          :tabindex="isConversationScrollable ? 0 : undefined"
          class="flex max-h-[45dvh] flex-col overflow-y-auto rounded-xl border border-sand bg-white px-4 focus-visible:outline-2 focus-visible:outline-blue"
        >
          <!-- The message text. whitespace-pre-line shows the "\n" in a paragraph as a new line (used for the signature) -->
          <article class="flex flex-col gap-4 pt-5" :class="replies.length > 0 ? 'pb-5' : 'pb-10'">
            <p
              v-for="(paragraph, index) in message.paragraphs"
              :key="index"
              class="text-sm leading-[15px] font-normal whitespace-pre-line text-navy"
            >
              {{ paragraph }}
            </p>
          </article>

          <!-- The replies of the user, oldest first. Each one starts with "U" and the date and time it was sent -->
          <article
            v-for="reply in replies"
            :key="reply.sentAt"
            class="flex flex-col gap-2 border-t border-sand py-5"
          >
            <p class="flex items-baseline gap-2 text-xs leading-4">
              <span class="font-semibold text-blue">{{ $t("messages.you") }}</span>
              <!-- <time> tells browsers and screen readers that this text is a date -->
              <time :datetime="reply.sentAt" class="font-normal text-grey">
                {{ replyDate(reply) }}
              </time>
            </p>
            <!-- whitespace-pre-line keeps the new lines the user typed. break-words: a very long word wraps instead
                 of making the box wider -->
            <p class="text-sm leading-[15px] font-normal break-words whitespace-pre-line text-navy">{{ reply.text }}</p>
          </article>
        </div>
      </div>

      <!-- mt-auto pushes the button to the bottom of the screen, above the navigation bar, as in Figma.
           Primary button with the reply arrow in front. It opens the drawer to write a reply -->
      <div class="mt-auto flex justify-end">
        <button
          type="button"
          aria-haspopup="dialog"
          class="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue px-6 py-2 text-sm font-normal text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          @click="isReplyOpen = true"
        >
          <IconDisplay name="share" class="size-5" />
          {{ $t("messages.reply") }}
        </button>
      </div>

      <ProfileReplySheet
        :open="isReplyOpen"
        :recipient="message.senderName"
        :company="message.senderCompany"
        @close="isReplyOpen = false"
        @send="sendReply"
      />
    </div>

    <!-- An address with an unknown id, for example /profile/messages/99 -->
    <div v-else class="flex flex-1 flex-col gap-6 py-4">
      <PageHeader :title="$t('pageTitles.message')" :subtitle="$t('messages.notFound')" />
      <NuxtLink
        to="/profile/messages"
        class="flex min-h-11 items-center justify-center rounded-xl border border-sand bg-white px-4 py-2 text-sm font-normal text-blue focus-visible:outline-2 focus-visible:outline-blue"
      >
        {{ $t("messages.backToMessages") }}
      </NuxtLink>
    </div>
  </div>
</template>
