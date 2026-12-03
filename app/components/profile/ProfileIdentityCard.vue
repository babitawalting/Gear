<!-- app/components/profile/ProfileIdentityCard.vue
     The card at the top of the Profielinformatie page: the avatar, the name of the user and their short biography.
     It has the same card style as ProfileUserCard on the profile page (white, sand border, 12px corners).
     With `editing`:
     - the biography becomes a text field with a counter (at most 100 characters)
     - the avatar gets a camera badge. Tapping the avatar opens the phone's own picker (photo library or files), and the
       chosen picture is shown in the circle straight away
     - "Foto verwijderen" takes the picture away, so the avatar shows the initials again
     The card does not save anything itself: it tells the page the new biography and picture (update:bio, update:photo),
     and the page saves them together with the other details.
     Usage: <ProfileIdentityCard name="Ravi Santos" initials="RS" bio="Op weg naar de volgende stap" photo="" />
            <ProfileIdentityCard name="Ravi Santos" initials="RS" :bio="draft.bio" :photo="draft.photo" editing
              @update:bio="draft.bio = $event" @update:photo="draft.photo = $event" /> -->
<script lang="ts">
export default defineComponent({
  props: {
    // Full name of the user, for example "Ravi Santos"
    name: { type: String, required: true },
    // Initials for the avatar, for example "RS"
    initials: { type: String, required: true },
    // The grey line under the name, written by the user. Empty shows no line
    bio: { type: String, default: "" },
    // The profile picture as a data URL (app/utils/profilePhoto.ts). Empty shows the initials
    photo: { type: String, default: "" },
    // True shows the biography field and lets the user change the picture
    editing: { type: Boolean, default: false },
    // The error under the biography, in Dutch. Empty means it is right
    bioError: { type: String, default: "" },
  },
  // Tells the page that the biography or the picture changed
  emits: ["update:bio", "update:photo"],
  data() {
    return {
      // The longest biography (from app/utils/profileUser.ts), used for the field and the counter
      bioMaxLength,
      // True when the chosen file could not be used as a picture
      hasPhotoError: false,
      // True while a chosen picture is being made smaller (takes a moment for a big photo)
      isLoadingPhoto: false,
    };
  },
  computed: {
    // Unique ids, so the label, the counter and the errors can point to the field. Vue's $.uid is different for every component
    bioInputId(): string {
      return `profile-bio-${this.$.uid}`;
    },
    bioCounterId(): string {
      return `${this.bioInputId}-counter`;
    },
    bioErrorId(): string {
      return `${this.bioInputId}-error`;
    },
    hasBioError(): boolean {
      return this.bioError !== "";
    },
  },
  watch: {
    // A new edit round starts without the old picture error
    editing() {
      this.hasPhotoError = false;
    },
  },
  methods: {
    handleBioInput(event: Event) {
      const input = event.target as HTMLInputElement;
      this.$emit("update:bio", input.value);
    },
    // Tapping the avatar: open the phone's own picker by "clicking" the hidden file field
    choosePhoto() {
      (this.$refs.fileInput as HTMLInputElement).click();
    },
    // Runs when the user picked a file in the picker
    async handleFileChange(event: Event) {
      const input = event.target as HTMLInputElement;
      const file = input.files?.[0];
      // Empty the field, so picking the same file again later also counts as a change
      input.value = "";
      if (!file) return;
      this.hasPhotoError = false;
      this.isLoadingPhoto = true;
      try {
        // makeProfilePhoto (app/utils/profilePhoto.ts) cuts a square out of the middle and makes it small
        this.$emit("update:photo", await makeProfilePhoto(file));
      } catch {
        // Not an image, or a type the browser can't read (for example some RAW photos)
        this.hasPhotoError = true;
      } finally {
        this.isLoadingPhoto = false;
      }
    },
    removePhoto() {
      this.hasPhotoError = false;
      this.$emit("update:photo", "");
      // The remove button disappears, so the cursor goes to the avatar button for keyboard users
      this.$nextTick(() => (this.$refs.photoButton as HTMLButtonElement | undefined)?.focus());
    },
    // Puts the cursor in the biography field. The page calls this through a ref when the biography is too long
    focusBio() {
      (this.$refs.bioInput as HTMLInputElement | undefined)?.focus();
    },
  },
});
</script>

<template>
  <section class="flex w-full flex-col gap-4 rounded-xl border border-sand bg-white p-5">
    <!-- While editing, the avatar stays at the top next to the name and the field, instead of in the middle -->
    <div class="flex gap-4" :class="editing ? 'items-start' : 'items-center'">
      <template v-if="editing">
        <!-- The avatar is one button that opens the picker. The camera badge sits over its bottom right edge.
             aria-busy: screen readers hear that the picture is still being loaded -->
        <button
          ref="photoButton"
          type="button"
          :aria-label="$t('profileInformation.changePhoto')"
          :aria-busy="isLoadingPhoto"
          class="relative shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          @click="choosePhoto"
        >
          <ProfileAvatar :initials="initials" :photo="photo" size="large" :class="isLoadingPhoto ? 'opacity-60' : ''" />
          <!-- The camera badge: a small blue circle with a white edge (ring-white), so it stands out on the avatar and
               on a photo. Decoration: the button already says "Profielfoto wijzigen" -->
          <span
            class="absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full bg-blue text-white ring-2 ring-white"
            aria-hidden="true"
          >
            <IconDisplay name="camera" class="size-4" />
          </span>
        </button>
        <!-- The real file field is hidden: the avatar button opens it. accept="image/*" makes the phone offer the photo
             library, the camera and the files, and only pictures can be chosen. tabindex -1: keyboard users use the button -->
        <input ref="fileInput" type="file" accept="image/*" class="hidden" tabindex="-1" aria-hidden="true" @change="handleFileChange">
      </template>
      <ProfileAvatar v-else :initials="initials" :photo="photo" size="large" />

      <!-- min-w-0: a long name or biography may shrink and wrap instead of pushing the card wider than the screen -->
      <div class="flex min-w-0 flex-1 flex-col gap-1">
        <h2 class="text-xl leading-6 font-semibold break-words text-navy">{{ name }}</h2>

        <template v-if="editing">
          <label :for="bioInputId" class="mt-1 text-sm leading-5 font-normal text-navy">{{ $t("profileInformation.bio") }}</label>
          <!-- One line, so Enter still saves the form. maxlength stops typing (and pasting) after 100 characters -->
          <input
            :id="bioInputId"
            ref="bioInput"
            type="text"
            :value="bio"
            :maxlength="bioMaxLength"
            :aria-invalid="hasBioError"
            :aria-describedby="hasBioError ? `${bioCounterId} ${bioErrorId}` : bioCounterId"
            enterkeyhint="done"
            class="h-9 w-full min-w-0 rounded-xl border bg-white px-3 text-sm font-normal text-navy focus-visible:outline-2 focus-visible:outline-blue"
            :class="hasBioError ? 'border-red' : 'border-sand'"
            @input="handleBioInput"
          >
          <!-- The counter, small and grey on the right, for example "27/100 tekens" -->
          <p :id="bioCounterId" class="text-right text-sm leading-5 font-normal text-grey">
            {{ $t("profileInformation.bioCount", { count: bio.length, max: bioMaxLength }) }}
          </p>
          <p v-if="hasBioError" :id="bioErrorId" class="text-sm leading-5 font-normal text-red">{{ bioError }}</p>
        </template>
        <!-- break-words: a long word (or a link) breaks inside the card instead of running out of it -->
        <p v-else-if="bio !== ''" class="text-sm leading-5 font-normal break-words text-grey">{{ bio }}</p>
      </div>
    </div>

    <template v-if="editing">
      <!-- role="alert": screen readers read it straight away -->
      <p v-if="hasPhotoError" role="alert" class="text-sm leading-5 font-normal text-red">{{ $t("profileInformation.errors.photoInvalid") }}</p>
      <!-- Only when there is a picture: back to the initials. Cancel state, because it takes something away -->
      <CancelButton v-if="photo !== ''" :label="$t('profileInformation.removePhoto')" @click="removePhoto" />
    </template>
  </section>
</template>
