<!-- app/pages/profile/messages/index.vue
     The file name is the route: this page is at /profile/messages (Nuxt file-based routing).
     The messages overview from the Figma design "Profiel berichtenoverzicht V3".
     The messages are static example data from app/utils/profileMessages.ts.
     The search field looks at the name of the sender, the company and the subject (for example "Ben" or "Scaleway"). -->
<script lang="ts">
// definePageMeta gives the page extra settings for the layout (Nuxt reads it before the page is shown).
// bottomNav: show the navigation bar.
// There is no backTo on purpose: the back button goes back in the browser history (see TopBar), so the flow
// profile → messages → message goes back the same way. With backTo every back press would add a new history step,
// and back on the profile would then return to this page instead of the home screen.
// backTo: Berichten is a page of the profile, so the back button goes to the profile ("Ravi's profiel")
definePageMeta({ bottomNav: true, backTo: "/profile" });

export default defineComponent({
  // setup() is only used for Nuxt's useSeoMeta, which sets the page <title>.
  // The title is a function, so it changes by itself when the language changes (useNuxtApp() gives $t outside a template)
  setup() {
    const { $t } = useNuxtApp();
    useSeoMeta({ title: () => $t("pageTitles.messages") });
  },
  data() {
    return {
      // What the user typed in the search field
      search: "",
      // The chosen order in the "Sorteren" menu. Normally the newest message is at the top
      sort: "newest",
      // The choices of the "Sorteren" menu (from app/utils/sortOptions.ts): on date and alphabetical
      sortOptions,
      // profileMessages is auto-imported from app/utils/profileMessages.ts
      messages: profileMessages,
    };
  },
  computed: {
    // The messages that fit the search (messageMatchesSearch, app/utils/profileMessages.ts), in the order chosen in
    // "Sorteren". Alphabetical sorts on the subject of the message
    sortedMessages(): ProfileMessage[] {
      const foundMessages = this.messages.filter((message) => messageMatchesSearch(message, this.search));
      return sortItems(foundMessages, this.sort, (message) => message.subject, (message) => message.dateIso);
    },
  },
});
</script>

<template>
  <div class="flex flex-1 flex-col gap-6 py-4">
    <PageHeader :title="$t('pageTitles.messages')" :subtitle="$t('messages.subtitle')" />

    <div class="flex flex-col gap-2.5">
      <SearchBar v-model="search" :placeholder="$t('messages.search')" />
      <FilterBar v-model:sort="sort" :sort-options="sortOptions" />
    </div>

    <!-- MovingList: when the order or the filter changes, the cards slide to their new place instead of jumping -->
    <MovingList v-if="sortedMessages.length > 0" class="-mt-2 flex flex-col gap-3">
      <li v-for="message in sortedMessages" :key="message.id">
        <ProfileMessageCard
          :to="`/profile/messages/${message.id}`"
          :sender-name="message.senderName"
          :sender-initials="message.senderInitials"
          :subject="message.subject"
          :is-unread="message.isUnread"
        />
      </li>
    </MovingList>
    <!-- role="status" makes screen readers announce this when nothing matches the search -->
    <p v-else role="status" class="-mt-2 text-sm font-normal text-grey">{{ $t("messages.noResults") }}</p>
  </div>
</template>
