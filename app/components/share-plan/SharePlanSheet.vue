<!-- app/components/share-plan/SharePlanSheet.vue
     The drawer that slides up from the bottom to share a plan with other people.
     The user can search, chooses one or more people from the list and presses "Plan delen".
     It is built with BottomSheet (slides up, can be swiped down). fixed-height: the drawer keeps the same height
     while the user searches, also when only one name is left.
     Usage: <SharePlanSheet :open="isShareSheetOpen" :contacts="contacts" @close="isShareSheetOpen = false" @share="sharePlan" />
            contacts looks like: [{ id: "1", name: "Anna Jansen", organisation: "Fontys" }] -->
<script lang="ts">
// The shape of one person in the list, so TypeScript knows which fields a contact has
interface Contact {
  id: string;
  name: string;
  organisation: string;
}

export default defineComponent({
  props: {
    // True when the drawer is shown. The parent decides when to open and close it
    open: { type: Boolean, default: false },
    // The people the plan was recently shared with
    contacts: { type: Array as PropType<Contact[]>, required: true },
  },
  // "close": the user closed the drawer (swiping it down, a tap next to it or Escape)
  // "share": the user pressed "Plan delen", the value is a list with the ids of the chosen people
  emits: ["close", "share"],
  data() {
    return {
      // What the user typed in the search field
      search: "",
      // The ids of the chosen people
      selectedIds: [] as string[],
    };
  },
  computed: {
    // The people that match the search, on name or organisation. Upper and lower case don't matter
    filteredContacts(): Contact[] {
      const searchText = this.search.trim().toLowerCase();
      return this.contacts.filter((contact) => {
        return (
          contact.name.toLowerCase().includes(searchText)
          || contact.organisation.toLowerCase().includes(searchText)
        );
      });
    },
    hasSelection(): boolean {
      return this.selectedIds.length > 0;
    },
  },
  watch: {
    // Every time the drawer opens it starts empty again
    open(isOpen: boolean) {
      if (isOpen) {
        this.search = "";
        this.selectedIds = [];
      }
    },
  },
  methods: {
    isSelected(contact: Contact): boolean {
      return this.selectedIds.includes(contact.id);
    },
    // Chooses the person, or un-chooses them when they were already chosen
    toggleContact(contact: Contact) {
      if (this.isSelected(contact)) {
        this.selectedIds = this.selectedIds.filter((id) => id !== contact.id);
      } else {
        this.selectedIds.push(contact.id);
      }
    },
    handleShare() {
      this.$emit("share", this.selectedIds);
    },
  },
});
</script>

<template>
  <BottomSheet
    :open="open"
    title="Deel mijn plan"
    subtitle="Met wie wil je dit plan delen?"
    fixed-height
    @close="$emit('close')"
  >
    <template #top>
      <SearchBar v-model="search" placeholder="Zoek op gebruikersnaam, e-mail of organisatie" />
      <h3 class="mt-2 text-sm font-semibold text-navy">Recentelijk gedeeld met</h3>
    </template>

    <!-- MovingList: when the search changes, the names slide to their new place instead of jumping -->
    <MovingList class="flex flex-col gap-3">
      <li v-for="contact in filteredContacts" :key="contact.id">
        <SharePlanContactRow
          :name="contact.name"
          :organisation="contact.organisation"
          :is-selected="isSelected(contact)"
          @toggle="toggleContact(contact)"
        />
      </li>
    </MovingList>
    <!-- Shown when the search finds nobody. role="status": screen readers announce it -->
    <p v-if="filteredContacts.length === 0" role="status" class="text-sm font-normal text-grey">Geen resultaten gevonden.</p>

    <!-- The bottom button, always visible. Grey and disabled until at least one person is chosen -->
    <template #footer>
      <PrimaryButton label="Plan delen" icon="share" :disabled="!hasSelection" @click="handleShare" />
    </template>
  </BottomSheet>
</template>
