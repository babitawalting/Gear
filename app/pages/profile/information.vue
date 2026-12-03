<!-- app/pages/profile/information.vue
     The file name is the route: this page is at /profile/information (Nuxt file-based routing).
     "Profielinformatie" from the profile page, from the Figma design "Profiel information page".
     It shows the personal details of the user. "Gegevens wijzigen" turns the details into text fields on this same page,
     and lets the user change the biography and the profile picture in the card at the top:
     "Opslaan" (or Enter) checks and saves everything, "Annuleren" (or Escape) throws all changes away.
     The details are kept by the profile plugin ($profile, app/plugins/profile.ts) and saved in the browser.
     The top bar, the background shapes and the navigation bar come from the default layout. -->
<script lang="ts">
import type { ComponentPublicInstance } from "vue";

// definePageMeta gives the page extra settings for the layout (Nuxt reads it before the page is shown).
// bottomNav: show the navigation bar. backTo: Profielinformatie is a page of the profile, so the back button goes to the profile
definePageMeta({ bottomNav: true, backTo: "/profile" });

// One field of the details card. key is the name of the detail in ProfileUser (app/utils/profileUser.ts)
interface DetailField {
  key: keyof ProfileUser;
  icon: string;
  labelKey: string;
  inputType: string;
  autocomplete: string;
  required: boolean;
}

export default defineComponent({
  // setup() is only used for Nuxt's useSeoMeta, which sets the page <title>.
  // The title is a function, so it changes by itself when the language changes (useNuxtApp() gives $t outside a template)
  setup() {
    const { $t } = useNuxtApp();
    useSeoMeta({ title: () => $t("pageTitles.profileInformation") });
  },
  data() {
    return {
      // The lines of the details card, in the order of the Figma design. labelKey is the key of the text in app/locales.
      // inputType and autocomplete give the phone the right keyboard and let the browser suggest the user's details
      fields: [
        { key: "firstName", icon: "user", labelKey: "profileInformation.firstName", inputType: "text", autocomplete: "given-name", required: true },
        { key: "lastName", icon: "id-card", labelKey: "profileInformation.lastName", inputType: "text", autocomplete: "family-name", required: true },
        { key: "email", icon: "envelope", labelKey: "profileInformation.email", inputType: "email", autocomplete: "email", required: true },
        { key: "phone", icon: "phone", labelKey: "profileInformation.phone", inputType: "tel", autocomplete: "tel", required: false },
      ] as DetailField[],
      // True while the details are text fields
      isEditing: false,
      // A copy of the details while editing. The saved details ($profile) only change when "Opslaan" is tapped,
      // so "Annuleren" simply forgets this copy
      draft: { ...defaultProfileUser } as ProfileUser,
      // False until the user tries to save once. Errors are only shown after that, not while someone is still typing
      // for the first time. After that they update while typing, so an error disappears as soon as it is fixed
      hasTriedToSave: false,
    };
  },
  computed: {
    // The saved details (reactive: after saving, the card and the top bar update by themselves)
    user(): ProfileUser {
      return this.$profile.state;
    },
    fullName(): string {
      return this.$profile.fullName();
    },
    initials(): string {
      return this.$profile.initials();
    },
    // The errors of the draft, for example { email: "profileInformation.errors.emailInvalid" } (keys of texts in app/locales)
    errors(): Partial<Record<keyof ProfileUser, string>> {
      return this.hasTriedToSave ? validateProfileUser(this.draft) : {};
    },
    // The biography error, as text (empty when the biography is right)
    bioError(): string {
      return this.errors.bio ? this.$t(this.errors.bio) : "";
    },
    // True when the user changed something that is not saved yet (a detail, the biography or the picture)
    hasUnsavedChanges(): boolean {
      if (!this.isEditing) return false;
      const hasChangedDetail = this.fields.some((field) => this.draft[field.key].trim() !== this.user[field.key]);
      return hasChangedDetail || this.draft.bio.trim() !== this.user.bio || this.draft.photo !== this.user.photo;
    },
  },
  watch: {
    // Tells the back button (TopBar) if this page has unsaved changes ($unsavedChanges, app/plugins/unsaved-changes.ts).
    // Then the back button first asks "Wijzigingen niet opgeslagen"
    hasUnsavedChanges: {
      handler(hasChanges: boolean) {
        this.$unsavedChanges.set(hasChanges);
      },
      immediate: true,
    },
  },
  methods: {
    // "Gegevens wijzigen": copy the saved details into the fields and put the cursor in the first field
    startEditing() {
      this.draft = { ...this.user };
      this.hasTriedToSave = false;
      this.isEditing = true;
      // $nextTick waits until Vue has drawn the text fields, so they exist before we focus one
      this.$nextTick(() => this.focusField(this.fields[0]!.key));
    },
    // "Annuleren" or Escape: forget the changes and show the saved details again
    cancelEditing() {
      if (!this.isEditing) return;
      this.isEditing = false;
      this.$nextTick(() => this.focusEditButton());
    },
    // "Opslaan" or Enter (pressing Enter in a field submits the <form>)
    save() {
      this.hasTriedToSave = true;
      const errors = validateProfileUser(this.draft);
      // Put the cursor in the first field with an error, so the user (and a screen reader) goes straight to it
      // The biography is at the top of the page, so it comes first
      if (errors.bio) {
        (this.$refs.identityCard as { focusBio: () => void } | undefined)?.focusBio();
        return;
      }
      const firstWrongField = this.fields.find((field) => errors[field.key]);
      if (firstWrongField) {
        this.focusField(firstWrongField.key);
        return;
      }
      // Save without spaces at the start or end
      this.$profile.save({
        firstName: this.draft.firstName.trim(),
        lastName: this.draft.lastName.trim(),
        email: this.draft.email.trim(),
        phone: this.draft.phone.trim(),
        bio: this.draft.bio.trim(),
        photo: this.draft.photo,
      });
      this.isEditing = false;
      this.$toast.show({ title: this.$t("profileInformation.saved"), message: this.$t("profileInformation.savedText") });
      this.$nextTick(() => this.focusEditButton());
    },
    // The rows are in a v-for, so their ref is a list with one row in it
    focusField(key: keyof ProfileUser) {
      const rows = this.$refs[key] as { focus: () => void }[] | undefined;
      rows?.[0]?.focus();
    },
    // After saving or cancelling the cursor goes back to "Gegevens wijzigen", so keyboard users don't lose their place
    focusEditButton() {
      const button = this.$refs.editButton as ComponentPublicInstance | undefined;
      (button?.$el as HTMLButtonElement | undefined)?.focus();
    },
  },
});
</script>

<template>
  <div class="flex flex-1 flex-col gap-6 py-4">
    <PageHeader :title="$t('pageTitles.profileInformation')" :subtitle="$t('profileInformation.subtitle')" />

    <!-- One <form> around both cards: pressing Enter in any field (also the biography) submits it, which saves
         (@submit.prevent stops the page from reloading).
         novalidate: the page checks the fields itself, so the messages are in Dutch and look like the rest of GEAR -->
    <form class="flex flex-col gap-6" novalidate @submit.prevent="save" @keydown.esc="cancelEditing">
      <!-- While editing, the card shows the draft (the new biography and picture are visible straight away),
           otherwise the saved details. The name and initials stay the saved ones until "Opslaan" -->
      <ProfileIdentityCard
        ref="identityCard"
        :name="fullName"
        :initials="initials"
        :bio="isEditing ? draft.bio : user.bio"
        :photo="isEditing ? draft.photo : user.photo"
        :editing="isEditing"
        :bio-error="bioError"
        @update:bio="draft.bio = $event"
        @update:photo="draft.photo = $event"
      />

      <section
        class="flex w-full flex-col gap-4 rounded-xl border border-sand bg-white px-5 pt-2 pb-5"
        aria-labelledby="profile-details"
      >
        <!-- The card has no visible title in Figma, so the heading is only there for screen readers -->
        <h2 id="profile-details" class="sr-only">{{ $t("profileInformation.details") }}</h2>
        <!-- divide-y: a sand line between the rows, and one under the last row to separate it from the buttons -->
        <ul class="flex flex-col divide-y divide-sand border-b border-sand">
          <li v-for="field in fields" :key="field.key">
            <ProfileDetailRow
              :ref="field.key"
              v-model="draft[field.key]"
              :icon="field.icon"
              :label="$t(field.labelKey)"
              :value="user[field.key]"
              :editing="isEditing"
              :input-type="field.inputType"
              :autocomplete="field.autocomplete"
              :required="field.required"
              :error="errors[field.key] ? $t(errors[field.key]!) : ''"
            />
          </li>
        </ul>

        <!-- Reading: one Primary button. Editing: "Annuleren" (Cancel state) and "Opslaan" (Primary) next to each other.
             type="submit" on "Opslaan" makes it submit the form, the same as pressing Enter -->
        <PrimaryButton v-if="!isEditing" ref="editButton" :label="$t('profileInformation.edit')" icon="edit" @click="startEditing" />
        <div v-else class="flex gap-3">
          <CancelButton :label="$t('common.cancel')" @click="cancelEditing" />
          <PrimaryButton type="submit" :label="$t('profileInformation.save')" icon="floppy-disk" />
        </div>
      </section>
    </form>
  </div>
</template>
