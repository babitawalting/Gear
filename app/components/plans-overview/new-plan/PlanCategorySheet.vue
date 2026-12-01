<!-- app/components/plans-overview/new-plan/PlanCategorySheet.vue
     The drawer that slides up from the bottom to choose the category of a new plan.
     It looks and works like the "Bewijs toevoegen" drawer: it is built with BottomSheet (slides up, can be swiped down,
     a tap next to it or Escape closes it), with one main button at the bottom.
     Usage: <PlanCategorySheet :open="isSheetOpen" @close="isSheetOpen = false" @start="startPlan" /> -->
<script lang="ts">
export default defineComponent({
  props: {
    // True when the drawer is shown. The parent decides when to open and close it
    open: { type: Boolean, default: false },
  },
  // "close": the user closed the drawer (swipe down, Escape or a tap next to it)
  // "start": the user chose a category and pressed "Plan starten", the value is the chosen category
  emits: ["close", "start"],
  data() {
    return {
      // The chosen category: "education", "career" or "personal". Empty means nothing chosen yet
      category: "",
    };
  },
  watch: {
    // Every time the drawer opens it starts without a choice
    open(isOpen: boolean) {
      if (isOpen) {
        this.category = "";
      }
    },
  },
  methods: {
    handleStart() {
      this.$emit("start", this.category);
    },
  },
});
</script>

<template>
  <BottomSheet :open="open" :title="$t('common.category')" :subtitle="$t('newPlan.categoryQuestion')" @close="$emit('close')">
    <div role="radiogroup" :aria-label="$t('common.category')" class="flex flex-col gap-4">
      <PlanCategorySheetRow v-model="category" name="category" value="education" :label="$t('categories.education')" icon="school" />
      <PlanCategorySheetRow v-model="category" name="category" value="career" :label="$t('categories.career')" icon="industry" />
      <PlanCategorySheetRow v-model="category" name="category" value="personal" :label="$t('categories.personal')" icon="id-card" />
    </div>

    <!-- "Plan starten" is Disabled (grey) until a category is chosen -->
    <template #footer>
      <PrimaryButton :label="$t('newPlan.start')" :disabled="category === ''" @click="handleStart" />
    </template>
  </BottomSheet>
</template>
