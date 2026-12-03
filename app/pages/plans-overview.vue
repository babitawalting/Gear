<!-- app/pages/plans-overview.vue
     The file name is the route: this page is at /plans-overview (Nuxt file-based routing). -->
<script lang="ts">
// definePageMeta gives the page extra settings for the layout (Nuxt reads it before the page is shown).
// This page shows the navigation bar at the bottom (BottomNav in the default layout).
definePageMeta({ bottomNav: true });

export default defineComponent({
  // setup() is only used for Nuxt's useSeoMeta, which sets the page <title>.
  // The title is a function, so it changes by itself when the language changes (useNuxtApp() gives $t outside a template)
  setup() {
    const { $t } = useNuxtApp();
    useSeoMeta({ title: () => $t("pageTitles.plans") });
  },
  data() {
    return {
      // "overview" shows the active plans, "archive" shows the archived plans
      view: "overview",
      // The two options of the switch: the value, the text and the icon of each
      viewOptions: [
        { value: "overview", labelKey: "plans.overview", icon: "file-lines" },
        { value: "archive", labelKey: "plans.archive", icon: "archive" },
      ],
      search: "",
      // True while the category sheet (the pop-up to start a new plan) is shown
      isCategorySheetOpen: false,
      // All plans of the user. Loaded in mounted(), because the plans are saved in the browser (see app/utils/overviewPlans.ts)
      plans: [] as OverviewPlan[],
      // False until the plans are loaded, so "Geen plannen gevonden" does not flash by before that
      hasLoadedPlans: false,
      // The plan whose three dots were tapped. null means none. The options sheet and the share sheet work on this plan
      selectedPlan: null as OverviewPlan | null,
      isOptionsSheetOpen: false,
      isShareSheetOpen: false,
      // Sample data for now: the people the user recently shared a plan with (app/utils/sharePlanContacts.ts)
      contacts: recentContacts,
    };
  },
  computed: {
    // The plans that match the chosen view (Overzicht/Archief) and the search text
    filteredPlans() {
      const isArchive = this.view === "archive";
      const searchText = this.search.trim().toLowerCase();
      return this.plans.filter((plan) => {
        const matchesView = plan.isArchived === isArchive;
        const matchesSearch = plan.title.toLowerCase().includes(searchText);
        return matchesView && matchesSearch;
      });
    },
  },
  // mounted() runs once, when the page is on the screen. The progress of each plan is saved in the browser by the plan page,
  // so here we read it and show the same percentage on the card
  mounted() {
    // /plans-overview?view=archive opens the "Archief" tab (the plan page does this after "Plan archiveren").
    // $route.query holds the part of the address after the "?"
    if (this.$route.query.view === "archive") {
      this.view = "archive";
    }
    // loadOverviewPlans is auto-imported from app/utils/overviewPlans.ts. The shared plans overview (/shared) uses it too
    this.plans = loadOverviewPlans();
    this.hasLoadedPlans = true;
  },
  methods: {
    // Called when the user taps the three dots on a card: remember which plan it is and open the options sheet
    openMenu(plan: OverviewPlan) {
      this.selectedPlan = plan;
      this.isOptionsSheetOpen = true;
    },
    // "Plan archiveren" in the options sheet. The plan moves to the "Archief" view
    archiveSelectedPlan() {
      this.isOptionsSheetOpen = false;
      if (!this.selectedPlan) return;
      archiveOverviewPlan(this.selectedPlan);
      this.plans = loadOverviewPlans();
      // $toast: the short message at the top (app/plugins/toast.ts)
      this.$toast.show({ title: this.$t("toasts.planArchived"), message: this.$t("toasts.planArchivedText"), messageTitle: this.selectedPlan.title });
    },
    // "Plan uit archief halen" in the options sheet (only for an archived plan). The plan moves back to the "Overzicht" view
    unarchiveSelectedPlan() {
      this.isOptionsSheetOpen = false;
      if (!this.selectedPlan) return;
      unarchiveOverviewPlan(this.selectedPlan);
      this.plans = loadOverviewPlans();
      this.$toast.show({ title: this.$t("toasts.planRestored"), message: this.$t("toasts.planRestoredText"), messageTitle: this.selectedPlan.title });
    },
    // "Plan delen" in the options sheet: the options sheet closes and the share sheet opens
    startSharing() {
      this.isOptionsSheetOpen = false;
      this.isShareSheetOpen = true;
    },
    // Called by the share sheet with the ids of the chosen people. Sharing is not saved with the people yet,
    // so we only remember that the plan is shared and show the "Plan gedeeld" message (tapping it opens the plan)
    shareSelectedPlan() {
      this.isShareSheetOpen = false;
      if (!this.selectedPlan) return;
      shareOverviewPlan(this.selectedPlan);
      this.plans = loadOverviewPlans();
      this.$toast.show({ title: this.$t("toasts.planShared"), message: this.$t("toasts.planSharedText"), messageTitle: this.selectedPlan.title, to: this.selectedPlan.to });
    },
    // Called when the user chose a category and pressed "Plan starten"
    handleStartPlan(category: string) {
      this.isCategorySheetOpen = false;
      if (category === "personal") {
        // navigateTo is a Nuxt function (auto-imported) that goes to another page
        navigateTo("/personal-plan-flow/choose-plan");
      } else if (category === "education") {
        navigateTo("/education-plan-flow/choose-plan");
      } else if (category === "career") {
        navigateTo("/career-plan-flow/choose-plan");
      }
    },
  },
});
</script>

<template>
  <div class="flex flex-1 flex-col gap-4 py-4">
    <!-- The filters are made by other team members and go here later. The top bar and navigation bar come from the layout -->
    <PageHeader :title="$t('pageTitles.plans')" :subtitle="$t('plans.subtitle')" />
    <ArchiveSwitch v-model="view" :options="viewOptions" :label="$t('plans.viewLabel')" />
    <SearchBar v-model="search" :placeholder="$t('plans.search')" />

    <!-- MovingList: when the order or the filter changes, the cards slide to their new place instead of jumping.
         Switching between Overzicht and Archief fades the old cards out and the new cards in -->
    <MovingList v-if="filteredPlans.length > 0" class="flex flex-col gap-4">
      <li v-for="plan in filteredPlans" :key="plan.id">
        <!-- Archived plans get their own card, with the archive date instead of a progress bar -->
        <PlansOverviewArchiveCard
          v-if="plan.isArchived"
          :title="plan.title"
          :category="plan.category"
          :archived-at="plan.archivedAt"
          :is-shared="plan.isShared"
          @open-menu="openMenu(plan)"
        />
        <PlansOverviewCard
          v-else
          :title="plan.title"
          :to="plan.to"
          :category="plan.category"
          :progress="plan.progress"
          :is-shared="plan.isShared"
          @open-menu="openMenu(plan)"
        />
      </li>
    </MovingList>
    <!-- role="status" makes screen readers announce this when the list becomes empty -->
    <p v-else-if="hasLoadedPlans" role="status" class="text-sm font-normal text-grey">{{ $t("plans.noPlans") }}</p>

    <!-- Sticks to the bottom right of the column, 24px above the navigation bar (--bottom-nav-space is set in the layout).
         It opens the category sheet to start a new plan -->
    <div class="sticky bottom-[calc(var(--bottom-nav-space)+24px)] mt-auto flex justify-end">
      <AddButton :label="$t('plans.newPlan')" @click="isCategorySheetOpen = true" />
    </div>

    <PlanCategorySheet
      :open="isCategorySheetOpen"
      @close="isCategorySheetOpen = false"
      @start="handleStartPlan"
    />
    <!-- The three dots of a card: choose "Plan archiveren" or "Plan delen" -->
    <PlansOverviewOptionsSheet
      :open="isOptionsSheetOpen"
      :title="selectedPlan?.title ?? ''"
      :is-archived="selectedPlan?.isArchived ?? false"
      @close="isOptionsSheetOpen = false"
      @archive="archiveSelectedPlan"
      @unarchive="unarchiveSelectedPlan"
      @share="startSharing"
    />
    <SharePlanSheet
      :open="isShareSheetOpen"
      :contacts="contacts"
      @close="isShareSheetOpen = false"
      @share="shareSelectedPlan"
    />
  </div>
</template>
