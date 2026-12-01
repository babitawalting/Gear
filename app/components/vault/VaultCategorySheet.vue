<!-- app/components/vault/VaultCategorySheet.vue
     The drawer that slides up from the bottom when the user taps the + on the vault page ("Toevoegen").
     The user chooses the category of the new document and presses "Document toevoegen".
     It looks and works like the "Bewijs toevoegen" drawer: it is built with BottomSheet (slides up, can be swiped down,
     a tap next to it or Escape closes it), with one main button at the bottom.
     Usage: <VaultCategorySheet :open="isSheetOpen" @close="isSheetOpen = false" @choose="addDocument" /> -->
<script lang="ts">
export default defineComponent({
  props: {
    // True when the drawer is shown. The parent decides when to open and close it
    open: { type: Boolean, default: false },
  },
  // "close": the user closed the drawer (swipe down, Escape or a tap next to it)
  // "choose": the user chose a category and pressed "Document toevoegen", the value is the category, for example "career"
  emits: ["close", "choose"],
  data() {
    return {
      // The chosen category. Empty means nothing chosen yet
      category: "",
      // The categories of the vault with their icons, from app/utils/vaultDocuments.ts
      categories: vaultCategories,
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
    handleChoose() {
      this.$emit("choose", this.category);
    },
  },
});
</script>

<template>
  <BottomSheet :open="open" :title="$t('common.add')" :subtitle="$t('vault.categoryQuestion')" @close="$emit('close')">
    <!-- The same rows as in the category drawer of a new plan (shared component) -->
    <div role="radiogroup" :aria-label="$t('common.category')" class="flex flex-col gap-4">
      <PlanCategorySheetRow
        v-for="item in categories"
        :key="item.value"
        v-model="category"
        name="vault-category"
        :value="item.value"
        :label="$t(item.labelKey)"
        :icon="item.icon"
      />
    </div>

    <!-- "Document toevoegen" is Disabled (grey) until a category is chosen -->
    <template #footer>
      <PrimaryButton :label="$t('vault.addDocument')" :disabled="category === ''" @click="handleChoose" />
    </template>
  </BottomSheet>
</template>
