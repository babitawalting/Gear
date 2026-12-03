<!-- app/pages/shared.vue
     The file name is the route: this page is at /shared (Nuxt file-based routing).
     The overview of shared plans ("Gedeeld") from the Figma design "Gedeelde planoverzicht".
     It looks like the plans overview, but it is only for viewing: no archive, no "Nieuw plan" button.
     It shows the plans the user shared with "Plan delen" on the plan page (the saved isShared of the plan),
     plus one fixed example plan from the design ("B-Rijbewijs halen"), so the page is never empty.
     The "Gedeeld" item in BottomNav links here by itself, because this page exists. -->
<script lang="ts">
// definePageMeta gives the page extra settings for the layout (Nuxt reads it before the page is shown).
// This page shows the navigation bar at the bottom (BottomNav in the default layout)
definePageMeta({ bottomNav: true });

// One card on this page: a shared plan of the user or the example plan.
// `key` is unique for every card ("plan-7", "example-driving-licence"), so Vue can tell the cards apart
interface SharedPlanCard {
  key: string;
  title: string;
  category: string;
  // The address of the page of the plan. Empty for the example plan: it has no page, so its card is not a link
  to: string;
  progress: number;
}

export default defineComponent({
  // setup() is only used for Nuxt's useSeoMeta, which sets the page <title>.
  // The title is a function, so it changes by itself when the language changes (useNuxtApp() gives $t outside a template)
  setup() {
    const { $t } = useNuxtApp();
    useSeoMeta({ title: () => $t("pageTitles.shared") });
  },
  data() {
    return {
      search: "",
      // The chosen category (for example "career"). Empty means all categories
      filter: "",
      // The chosen order in the "Sorteren" menu. Normally A to Z
      sort: "a-z",
      // Plans don't have a date yet, so this menu only sorts on name (from app/utils/sortOptions.ts)
      sortOptions: alphabeticalSortOptions,
      // The three plan categories
      filters: [
        { value: "career", labelKey: "categories.career", icon: "industry" },
        { value: "education", labelKey: "categories.education", icon: "school" },
        { value: "personal", labelKey: "categories.personal", icon: "id-card" },
      ],
      // All plans of the user. Loaded in mounted(), because the plans are saved in the browser (see app/utils/overviewPlans.ts)
      plans: [] as OverviewPlan[],
      // False until the plans are loaded, so "Geen gedeelde plannen gevonden" does not flash by before that
      hasLoadedPlans: false,
      // A fixed example from the Figma design. It only lives on this page: it is never saved and is not a plan of the user,
      // so it does not show up in the plans overview
      examplePlans: [
        { key: "example-driving-licence", title: "B-Rijbewijs halen", category: "personal", to: "", progress: 100 },
      ] as SharedPlanCard[],
    };
  },
  computed: {
    // The plans the user shared ("Plan delen" on the plan page), followed by the example plan.
    // Archived plans are left out: this page has no archive
    sharedPlans(): SharedPlanCard[] {
      const userPlans = this.plans
        .filter((plan) => plan.isShared && !plan.isArchived)
        // ?from=shared: the plan page then knows it was opened from "Gedeeld", so its back button comes back here
        // (app/utils/fromPages.ts). Without it, the back button would go to "Plannen"
        .map((plan) => ({ key: `plan-${plan.id}`, title: plan.title, category: plan.category, to: `${plan.to}?from=shared`, progress: plan.progress }));
      const cards = [...userPlans, ...this.examplePlans];
      // Every plan only once: a card whose key is already in the list is left out
      return cards.filter((card, index) => cards.findIndex((other) => other.key === card.key) === index);
    },
    // The shared plans that match the search and the chosen category, in the order chosen in "Sorteren"
    filteredPlans(): SharedPlanCard[] {
      const searchText = this.search.trim().toLowerCase();
      const plans = this.sharedPlans
        .filter((plan) => this.filter === "" || plan.category === this.filter)
        .filter((plan) => plan.title.toLowerCase().includes(searchText));
      // sortItems (app/utils/sortOptions.ts) needs to know where the title of a plan is
      return sortItems(plans, this.sort, (plan) => plan.title);
    },
  },
  // mounted() runs once, when the page is on the screen. Only there the browser storage with the plans can be read.
  // loadOverviewPlans is auto-imported from app/utils/overviewPlans.ts, the plans overview uses the same function
  mounted() {
    this.plans = loadOverviewPlans();
    this.hasLoadedPlans = true;
  },
});
</script>

<template>
  <div class="flex flex-1 flex-col gap-4 py-4">
    <!-- The same spacing as the plans overview and the vault: 16px (gap-4) between every part.
         The top bar and navigation bar come from the layout -->
    <PageHeader :title="$t('pageTitles.shared')" :subtitle="$t('shared.subtitle')" />
    <SearchBar v-model="search" :placeholder="$t('shared.search')" />
    <FilterBar v-model="filter" v-model:sort="sort" :filters="filters" :sort-options="sortOptions" />

    <!-- MovingList: when the order or the filter changes, the cards slide to their new place instead of jumping -->
    <MovingList v-if="filteredPlans.length > 0" class="flex flex-col gap-4">
      <li v-for="plan in filteredPlans" :key="plan.key">
        <!-- The same card as the plans overview: tapping it opens the plan (the example plan has no page, so no link).
             Every card on this page is shared, so the shared icon is always on.
             The three dots don't open a menu yet (the same as in the plans overview) -->
        <PlansOverviewCard
          :title="plan.title"
          :to="plan.to"
          :category="plan.category"
          :progress="plan.progress"
          is-shared
        />
      </li>
    </MovingList>
    <!-- role="status" makes screen readers announce this when nothing matches the search or filter -->
    <p v-else-if="hasLoadedPlans" role="status" class="text-sm font-normal text-grey">{{ $t("shared.noPlans") }}</p>
  </div>
</template>
