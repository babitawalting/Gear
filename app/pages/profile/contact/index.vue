<!-- app/pages/profile/contact/index.vue
     The file name is the route: index.vue in the folder profile/contact/ is the page /profile/contact (Nuxt file-based routing).
     "Contact" from the profile page, from the Figma design "Contact page": three ways to get help.
     - "Stuur een bericht" and "Telefoon" open in place (ContactExpandCard). Only one of them is open at a time.
       There is no support service yet, so sending and calling are only a demonstration.
     - "Veelgestelde vragen" opens its own page (/profile/contact/faq). -->
<script lang="ts">
// definePageMeta gives the page extra settings for the layout (Nuxt reads it before the page is shown).
// bottomNav: show the navigation bar. backTo: Contact is a page of the profile, so the back button goes to the profile
definePageMeta({ bottomNav: true, backTo: "/profile" });

export default defineComponent({
  // setup() is only used for Nuxt's useSeoMeta, which sets the page <title>.
  // The title is a function, so it changes by itself when the language changes (useNuxtApp() gives $t outside a template)
  setup() {
    const { $t } = useNuxtApp();
    useSeoMeta({ title: () => $t("pageTitles.contact") });
  },
  data() {
    return {
      // Which card is open: "message", "phone" or "" (none). Both start closed.
      // One value for both cards means opening one closes the other by itself
      openCard: "",
    };
  },
  methods: {
    // Opens a closed card (and so closes the other one), or closes the open card
    toggleCard(card: string) {
      this.openCard = this.openCard === card ? "" : card;
    },
  },
});
</script>

<template>
  <div class="flex flex-1 flex-col gap-6 py-4">
    <PageHeader :title="$t('pageTitles.contact')" :subtitle="$t('contact.subtitle')" />

    <ul class="flex flex-col gap-4">
      <li>
        <ContactExpandCard
          card-id="message"
          icon="envelope"
          :title="$t('contact.message')"
          :description="$t('contact.messageText')"
          :is-open="openCard === 'message'"
          @toggle="toggleCard('message')"
        >
          <ContactMessageForm />
        </ContactExpandCard>
      </li>
      <li>
        <ContactExpandCard
          card-id="phone"
          icon="phone"
          :title="$t('contact.phone')"
          :description="$t('contact.phoneSubtitle')"
          :is-open="openCard === 'phone'"
          @toggle="toggleCard('phone')"
        >
          <ContactPhonePanel />
        </ContactExpandCard>
      </li>
      <li>
        <!-- Unchanged: this banner opens the Veelgestelde vragen page -->
        <BannerArrow to="/profile/contact/faq" icon="circle-question" :title="$t('contact.faq')" :description="$t('contact.faqText')" />
      </li>
    </ul>
  </div>
</template>
