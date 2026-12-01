<!-- app/pages/career-plan-flow/choose-plan.vue
     The screen that opens after "career" was chosen in the category sheet.
     The file name is the route: this page is at /career-plan-flow/choose-plan (Nuxt file-based routing). -->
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
    useSeoMeta({ title: () => $t("pageTitles.newCareerPlan") });
  },
  data() {
    return {
      // The options the user can choose from. There is only one for now, more career plans may come later
      options: [
        { value: "job-application", titleKey: "flows.jobApplication", descriptionKey: "flows.jobApplicationText" },
      ],
      // The chosen option. With only one option it is chosen right away
      selectedOption: "job-application",
    };
  },
  computed: {
    // Nothing is chosen by the user yet: the only plan type is already selected for them
    hasUnsavedChanges(): boolean {
      return false;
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
    // Called when the user presses "Volgende". Only the job application plan exists, so it goes to its details
    goToNextStep() {
      // navigateTo is a Nuxt function (auto-imported) that goes to another page
      navigateTo("/career-plan-flow/job-application/plan-details");
    },
  },
});
</script>

<template>
  <div class="flex flex-1 flex-col gap-4 pt-4 pb-7">
    <PageHeader :title="$t('pageTitles.newCareerPlan')" :subtitle="$t('flows.careerQuestion')" />

    <div role="radiogroup" :aria-label="$t('flows.careerPlan')" class="flex flex-col gap-4">
      <OptionCard
        v-for="option in options"
        :key="option.value"
        v-model="selectedOption"
        name="option"
        :value="option.value"
        :title="$t(option.titleKey)"
        :description="$t(option.descriptionKey)"
      />
    </div>

    <!-- mt-auto pushes the button to the bottom of the screen -->
    <div class="mt-auto">
      <PrimaryButton :label="$t('common.next')" :disabled="selectedOption === ''" @click="goToNextStep" />
    </div>
  </div>
</template>
