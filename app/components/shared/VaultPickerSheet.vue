<!-- app/components/shared/VaultPickerSheet.vue
     The drawer that slides up from the bottom when the user taps "Bewijs toevoegen uit kluis" in a plan step.
     It shows all documents in the vault, with a search field and the category filters of the vault.
     The user chooses one or more documents and presses "Toevoegen".
     It is built with BottomSheet (slides up, can be swiped down). fixed-height: the drawer keeps the same height
     while the user filters or searches, also when only one document is left.
     Usage: <VaultPickerSheet :open="isVaultOpen" :hidden-ids="idsAlreadyInStep" @close="isVaultOpen = false" @add="addEvidence" /> -->
<script lang="ts">
export default defineComponent({
  props: {
    // True when the drawer is shown. The parent decides when to open and close it
    open: { type: Boolean, default: false },
    // The ids of documents that are already in the step: they are left out of the list, so they can't be added twice
    hiddenIds: { type: Array as PropType<string[]>, default: () => [] },
  },
  // "close": the user closed the drawer (swiping it down, a tap next to it or Escape)
  // "add": the user pressed "Toevoegen", the value is a list with the ids of the chosen documents
  emits: ["close", "add"],
  data() {
    return {
      // What the user typed in the search field
      search: "",
      // The chosen category filter, for example "certificates". Empty means all categories
      category: "",
      // The category filters for the FilterBar, from app/utils/vaultDocuments.ts
      filters: vaultCategories,
      // The ids of the chosen documents
      selectedIds: [] as string[],
      // All documents in the vault, the sample ones and the ones the user added. Loaded again every time the drawer opens
      documents: [] as VaultDocument[],
    };
  },
  computed: {
    // The documents that match the search (on name) and the chosen category, newest first.
    // The ones that are already in the step are left out
    filteredDocuments(): VaultDocument[] {
      const searchText = this.search.trim().toLowerCase();
      return this.documents
        .filter((document) => !this.hiddenIds.includes(document.id))
        .filter((document) => this.category === "" || document.category === this.category)
        .filter((document) => document.title.toLowerCase().includes(searchText))
        // "2026-09-17" texts can be compared like words: a later date comes later in the alphabet
        .sort((a, b) => b.date.localeCompare(a.date));
    },
    hasSelection(): boolean {
      return this.selectedIds.length > 0;
    },
  },
  watch: {
    // Every time the drawer opens it starts empty again, with the newest documents of the vault
    open(isOpen: boolean) {
      if (isOpen) {
        this.search = "";
        this.category = "";
        this.selectedIds = [];
        this.documents = loadVaultDocuments();
      }
    },
  },
  methods: {
    isSelected(document: VaultDocument): boolean {
      return this.selectedIds.includes(document.id);
    },
    // Chooses the document, or un-chooses it when it was already chosen
    toggleDocument(document: VaultDocument) {
      if (this.isSelected(document)) {
        this.selectedIds = this.selectedIds.filter((id) => id !== document.id);
      } else {
        this.selectedIds.push(document.id);
      }
    },
    handleAdd() {
      this.$emit("add", this.selectedIds);
    },
  },
});
</script>

<template>
  <BottomSheet
    :open="open"
    :title="$t('vaultPicker.title')"
    :subtitle="$t('vaultPicker.subtitle')"
    fixed-height
    @close="$emit('close')"
  >
    <!-- The search field and the category filters stay in place, only the list scrolls.
         Tapping a chosen filter again shows all documents -->
    <template #top>
      <SearchBar v-model="search" :placeholder="$t('vault.search')" />
      <FilterBar v-model="category" :filters="filters" />
    </template>

    <!-- MovingList: when the order or the filter changes, the cards slide to their new place instead of jumping.
         <ClientOnly> is a Nuxt component: its content is only drawn in the browser, not on the server.
         The documents are only loaded in the browser (when the drawer opens), so on the server the list would be empty,
         and Vue's list animation can't match an empty server list with the browser list ("hydration mismatch") -->
    <ClientOnly>
      <MovingList class="flex flex-col gap-3">
        <li v-for="document in filteredDocuments" :key="document.id">
          <VaultPickerRow
            :title="document.title"
            :category="document.category"
            :date="document.date"
            :is-selected="isSelected(document)"
            @toggle="toggleDocument(document)"
          />
        </li>
      </MovingList>
    </ClientOnly>
    <!-- Shown when the search and filter find nothing. role="status": screen readers announce it -->
    <p v-if="filteredDocuments.length === 0" role="status" class="text-sm font-normal text-grey">{{ $t("vault.noDocumentsFound") }}</p>

    <!-- The bottom button, always visible. Grey and disabled until at least one document is chosen -->
    <template #footer>
      <PrimaryButton :label="$t('common.add')" icon="plus" :disabled="!hasSelection" @click="handleAdd" />
    </template>
  </BottomSheet>
</template>
