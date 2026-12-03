<!-- app/pages/profile/contact/faq.vue
     The file name is the route: this page is at /profile/contact/faq (Nuxt file-based routing).
     "Veelgestelde vragen" from the Contact page: three questions about GEAR. Every question is closed at first,
     tapping a question opens its answer and tapping it again closes it.
     Because this file exists, the "Veelgestelde vragen" card on the Contact page works by itself (see isPageAvailable there). -->
<script lang="ts">
// definePageMeta gives the page extra settings for the layout (Nuxt reads it before the page is shown).
// bottomNav: show the navigation bar. backTo: this page is under Contact, so the back button goes to Contact
definePageMeta({ bottomNav: true, backTo: "/profile/contact" });

export default defineComponent({
  // setup() is only used for Nuxt's useSeoMeta, which sets the page <title>.
  // The title is a function, so it changes by itself when the language changes (useNuxtApp() gives $t outside a template)
  setup() {
    const { $t } = useNuxtApp();
    useSeoMeta({ title: () => $t("pageTitles.faq") });
  },
  data() {
    return {
      // The questions and answers. The values are keys of the texts in app/locales (contact.faqItems)
      faqItems: [
        { id: "new-plan", questionKey: "contact.faqItems.newPlanQuestion", answerKey: "contact.faqItems.newPlanAnswer" },
        { id: "vault", questionKey: "contact.faqItems.vaultQuestion", answerKey: "contact.faqItems.vaultAnswer" },
        { id: "share", questionKey: "contact.faqItems.shareQuestion", answerKey: "contact.faqItems.shareAnswer" },
      ],
      // The ids of the questions that are open. Empty: every question starts closed.
      // More than one can be open at the same time, so the user can compare answers
      openIds: [] as string[],
    };
  },
  methods: {
    isOpen(id: string): boolean {
      return this.openIds.includes(id);
    },
    // Opens a closed question, or closes an open one
    toggle(id: string) {
      this.openIds = this.isOpen(id) ? this.openIds.filter((openId) => openId !== id) : [...this.openIds, id];
    },
  },
});
</script>

<template>
  <div class="flex flex-1 flex-col gap-6 py-4">
    <PageHeader :title="$t('pageTitles.faq')" :subtitle="$t('contact.faqSubtitle')" />

    <ul class="flex flex-col gap-4">
      <li v-for="item in faqItems" :key="item.id">
        <ContactFaqItem
          :item-id="item.id"
          :question="$t(item.questionKey)"
          :answer="$t(item.answerKey)"
          :is-open="isOpen(item.id)"
          @toggle="toggle(item.id)"
        />
      </li>
    </ul>
  </div>
</template>
