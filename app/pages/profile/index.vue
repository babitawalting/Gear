<!-- app/pages/profile/index.vue
     The file name is the route: index.vue in the folder profile/ is the page /profile (Nuxt file-based routing).
     The profile screen from the Figma design "Profiel V3". The account button (RS) in the top bar opens this page.
     The top bar, the background shapes and the navigation bar come from the default layout, so this page only holds its own content. -->
<script lang="ts">
// definePageMeta gives the page extra settings for the layout (Nuxt reads it before the page is shown).
// bottomNav: show the navigation bar. None of its items is active here, because /profile is not one of its pages.
// accountButton: false hides the RS button in the top bar, because that button opens this page (Figma shows no button here).
// There is no backTo: the profile is directly under the home screen, so the back button goes home (see TopBar).
// Its own pages (Berichten, Instellingen, ...) set backTo: "/profile".
definePageMeta({ bottomNav: true, accountButton: false });

export default defineComponent({
  // setup() is only used for Nuxt's useSeoMeta, which sets the page <title>.
  // The title is a function, so it changes by itself when the language changes (useNuxtApp() gives $t outside a template)
  setup() {
    const { $t } = useNuxtApp();
    useSeoMeta({ title: () => $t("pageTitles.profile") });
  },
  data() {
    return {
      // The cards under the profile card. Only Berichten has a page now. The other pages are built later:
      // their cards are already shown as in Figma, but can't be tapped until the page exists (see isPageAvailable)
      menuItems: [
        { to: "/profile/messages", icon: "bell", titleKey: "profile.messages", descriptionKey: "profile.messagesText" },
        { to: "/profile/information", icon: "user", titleKey: "profile.information", descriptionKey: "profile.informationText" },
        { to: "/profile/settings", icon: "gear", titleKey: "profile.settings", descriptionKey: "profile.settingsText" },
        { to: "/profile/contact", icon: "envelope", titleKey: "profile.contact", descriptionKey: "profile.contactText" },
      ],
    };
  },
  computed: {
    // The details of the user, from the profile plugin ($profile, app/plugins/profile.ts).
    // They change when the user saves new details on Profielinformatie
    user(): { firstName: string; fullName: string; initials: string } {
      return { firstName: this.$profile.state.firstName, fullName: this.$profile.fullName(), initials: this.$profile.initials() };
    },
    // The page title, for example "Ravi’s profiel"
    pageTitle(): string {
      return this.$t("profile.pageTitle", { name: this.user.firstName });
    },
    // True when there are unread messages: then the bell on "Berichten" gets a red dot (static example data for now)
    hasUnreadMessages(): boolean {
      return hasUnreadProfileMessages();
    },
  },
  methods: {
    // True when the page exists. Nuxt makes a route for every file in app/pages, and $router.resolve()
    // looks the address up in that list (the same check as BottomNav and the home screen use).
    // As soon as someone adds for example app/pages/profile/settings.vue, that card works by itself.
    isPageAvailable(to: string): boolean {
      return this.$router.resolve(to).matched.length > 0;
    },
  },
});
</script>

<template>
  <div class="flex flex-1 flex-col gap-6 py-4">
    <PageHeader :title="pageTitle" :subtitle="$t('profile.subtitle')" />

    <ProfileUserCard :name="user.fullName" :initials="user.initials" :photo="$profile.state.photo" />

    <ul class="flex flex-col gap-4">
      <li v-for="item in menuItems" :key="item.to">
        <!-- inert: while the page does not exist, the card looks the same but can't be tapped or focused (no 404 page).
             The BannerArrow component itself is not changed for this -->
        <div :inert="!isPageAvailable(item.to)">
          <BannerArrow
            :to="item.to"
            :icon="item.icon"
            :title="$t(item.titleKey)"
            :description="$t(item.descriptionKey)"
            :has-notification="item.to === '/profile/messages' && hasUnreadMessages"
          />
        </div>
        <!-- inert also hides the card from screen readers, so they hear this sentence instead -->
        <p v-if="!isPageAvailable(item.to)" class="sr-only">{{ $t("common.pageComingSoon", { page: $t(item.titleKey) }) }}</p>
      </li>
    </ul>
  </div>
</template>
