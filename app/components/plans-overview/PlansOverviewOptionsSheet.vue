<!-- app/components/plans-overview/PlansOverviewOptionsSheet.vue
     The drawer that slides up from the bottom when the user taps the three dots on a plan card in the plan overview.
     It offers two options under each other: "Plan delen" (Primary) and "Plan archiveren" (Secondary, not the main action).
     An archived plan can not be shared or archived again: for it the drawer only offers "Plan uit archief halen".
     It is built with BottomSheet, like all drawers: it slides up, can be swiped down, and a tap next to it or Escape closes it.
     Usage: <PlansOverviewOptionsSheet :open="isSheetOpen" title="Rijbewijs BE" @close="isSheetOpen = false" @archive="archive" @share="share" /> -->
<script lang="ts">
export default defineComponent({
  props: {
    // True when the drawer is shown. The parent decides when to open and close it
    open: { type: Boolean, default: false },
    // The title of the plan, used in the text
    title: { type: String, default: "" },
    // True for a plan that is already archived: then the option is "Plan uit archief halen" instead of sharing and archiving
    isArchived: { type: Boolean, default: false },
  },
  // "close": the user closed the drawer (swipe down, a tap next to it or Escape)
  // "archive": the user chose "Plan archiveren"
  // "share": the user chose "Plan delen"
  // "unarchive": the user chose "Plan uit archief halen" (only for an archived plan)
  emits: ["close", "archive", "share", "unarchive"],
  computed: {
    // The grey line under the title, for example: Wat wilt u doen met "Rijbewijs BE"?
    subtitle(): string {
      // The title is not filled in here: BottomSheet puts it in the gap and cuts it off when it is too long
      return this.$t("plans.optionsQuestion");
    },
  },
});
</script>

<template>
  <BottomSheet :open="open" :title="$t('plans.options')" :subtitle="subtitle" :subtitle-title="title" @close="$emit('close')">
    <!-- The options under each other, as wide as the drawer -->
    <div class="flex flex-col gap-4">
      <!-- An archived plan only has one option: take it out of the archive. It is the main action, so it is blue -->
      <PrimaryButton v-if="isArchived" :label="$t('plans.unarchive')" @click="$emit('unarchive')" />
      <template v-else>
        <PrimaryButton :label="$t('plans.share')" icon="share" @click="$emit('share')" />
        <SecondaryButton :label="$t('plans.archivePlan')" icon="archive" @click="$emit('archive')" />
      </template>
    </div>
  </BottomSheet>
</template>
