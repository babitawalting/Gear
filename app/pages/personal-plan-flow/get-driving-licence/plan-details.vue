<!-- app/pages/personal-plan-flow/get-driving-licence/plan-details.vue
     The third screen of the "get your driving licence" plan: the user fills in the details of the plan.
     The file name is the route: this page is at /personal-plan-flow/get-driving-licence/plan-details (Nuxt file-based routing). -->
<script lang="ts">
// definePageMeta gives the page extra settings for the layout (Nuxt reads it before the page is shown).
// backTo: this is a step of setting up a new plan, so the back button leaves the setup and goes to the plans overview.
// When something was chosen or filled in, it first asks if the user wants to leave without saving (see hasUnsavedChanges)
definePageMeta({ backTo: "/plans-overview" });

export default defineComponent({
  // setup() is only used for Nuxt's useSeoMeta, which sets the page <title>.
  // The title is a function, so it changes by itself when the language changes (useNuxtApp() gives $t outside a template)
  setup() {
    const { $t } = useNuxtApp();
    useSeoMeta({ title: () => $t("pageTitles.planDetails") });
  },
  data() {
    // The previous screen sends the chosen licence in the address ("?title=Rijbewijs BE").
    // this.$route is the current address, this.$route.query holds the part after the "?"
    const titleFromAddress = this.$route.query.title;
    const licenseFromAddress = this.$route.query.license;
    return {
      // The code of the chosen licence, for example "be". It decides if there is a plan page for it
      license: typeof licenseFromAddress === "string" ? licenseFromAddress : "",
      // The title of the plan, filled in from the choice on the previous screen. The user can change it
      title: typeof titleFromAddress === "string" ? titleFromAddress : "",
      // The end date, written as "2026-11-14". Empty means no date
      endDate: "",
    };
  },
  computed: {
    // Always true: the user already chose a driving licence on the step before, and leaving now throws that away
    hasUnsavedChanges(): boolean {
      return true;
    },
  },
  watch: {
    // Tells the back button (TopBar) if this page has unsaved changes ($unsavedChanges, app/plugins/unsaved-changes.ts).
    // immediate: true runs it once right away when the page opens, and then every time the value changes
    hasUnsavedChanges: {
      handler(hasChanges: boolean) {
        this.$unsavedChanges.set(hasChanges);
      },
      immediate: true,
    },
  },
  methods: {
    // Called when the user presses "Volgende": starts a new plan with this title (0%, no evidence).
    // The plan does not exist in a database yet, so the id "1" is a sample (savePlanProgress is in app/utils).
    // It is the same id as the driving licence plan in the plans overview (app/utils/overviewPlans.ts), so the new plan
    // shows up there
    goToNextStep() {
      // Only the plan page of Rijbewijs BE exists so far. For the other licences there is no next page yet
      if (this.license !== "be") return;
      savePlanProgress("1", { ...emptyPlanProgress(), title: this.title.trim() });
      // The user goes to the plans overview, where the new plan is in the list. The short message at the top
      // confirms it ($toast, app/plugins/toast.ts); tapping it opens the new plan
      this.$toast.show({ title: this.$t("toasts.planCreated"), message: this.$t("toasts.planCreatedText"), messageTitle: this.title.trim(), to: "/plans/1" });
      navigateTo("/plans-overview");
    },
  },
});
</script>

<template>
  <div class="flex flex-1 flex-col gap-6 pt-4 pb-7">
    <PageHeader :title="$t('pageTitles.planDetails')" :subtitle="$t('flows.drivingLicence')" />

    <div class="flex flex-col gap-5">
      <FormField v-model="title" :label="$t('common.title')" required />
      <FormField v-model="endDate" :label="$t('common.endDate')" type="date" />
    </div>

    <!-- The title is required, so the button stays grey until it is filled in. mt-auto pushes it to the bottom -->
    <div class="mt-auto">
      <PrimaryButton :label="$t('common.next')" :disabled="title.trim() === ''" @click="goToNextStep" />
    </div>
  </div>
</template>
