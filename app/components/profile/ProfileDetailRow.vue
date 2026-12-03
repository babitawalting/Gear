<!-- app/components/profile/ProfileDetailRow.vue
     One line of the personal details on the Profielinformatie page: an icon, a label and the value under it.
     When the value is empty, a grey "Nog niet ingevuld" is shown instead.
     With `editing` the value becomes a text field (the label and icon stay in the same place), so the user can change it.
     The field has the same look as the shared FormField (white, sand border, 12px corners).
     Usage: <ProfileDetailRow icon="user" label="Voornaam" value="Ravi" />
            <ProfileDetailRow v-model="draft.email" icon="envelope" label="E-mailadres" editing input-type="email"
              autocomplete="email" :error="$t('profileInformation.errors.emailInvalid')" required /> -->
<script lang="ts">
export default defineComponent({
  props: {
    // Name of the icon in front of the label, see app/utils/icons.ts
    icon: { type: String, required: true },
    // What the value is, in Dutch, for example "Voornaam"
    label: { type: String, required: true },
    // The saved value, shown when not editing, for example "Ravi". Empty means the user has not filled it in yet
    value: { type: String, default: "" },
    // True shows a text field instead of the value
    editing: { type: Boolean, default: false },
    // What the user typed in the text field. With v-model the parent passes this in as `modelValue`
    modelValue: { type: String, default: "" },
    // The kind of field: "text", "email" or "tel". The phone shows a fitting keyboard for each kind
    inputType: { type: String, default: "text" },
    // Lets the browser fill the field in, for example "given-name", "family-name", "email" or "tel"
    autocomplete: { type: String, default: "off" },
    // True for a field that must be filled in: a star is shown after the label while editing
    required: { type: Boolean, default: false },
    // The error under the field, in Dutch. Empty means the field is right
    error: { type: String, default: "" },
  },
  // Tells the parent that the text changed (this makes v-model work)
  emits: ["update:modelValue"],
  computed: {
    hasValue(): boolean {
      return this.value !== "";
    },
    hasError(): boolean {
      return this.error !== "";
    },
    // A unique id for the field, so the <label> and the error can point to it. Vue's $.uid is a number that is
    // different for every component on the page
    inputId(): string {
      return `profile-detail-${this.$.uid}`;
    },
    errorId(): string {
      return `${this.inputId}-error`;
    },
  },
  methods: {
    handleInput(event: Event) {
      const input = event.target as HTMLInputElement;
      this.$emit("update:modelValue", input.value);
    },
    // Puts the cursor in the field. The page calls this through a ref, for example on the first field with an error
    focus() {
      (this.$refs.input as HTMLInputElement | undefined)?.focus();
    },
  },
});
</script>

<template>
  <!-- The icon has a fixed width (size-6), so every label and value starts at exactly the same place.
       While editing, the icon stays next to the label (items-start + mt) instead of in the middle of label and field -->
  <div class="flex gap-4 py-3" :class="editing ? 'items-start' : 'items-center'">
    <IconDisplay :name="icon" class="size-6 shrink-0 text-grey" />
    <div class="flex min-w-0 flex-1 flex-col">
      <template v-if="editing">
        <!-- The star is only for the eyes: screen readers get the real `required` attribute on the input -->
        <label :for="inputId" class="text-base leading-6 font-semibold text-navy">
          {{ label }}<span v-if="required" aria-hidden="true">*</span>
        </label>
        <!-- aria-invalid and aria-describedby: screen readers say that the field is wrong and read the error -->
        <input
          :id="inputId"
          ref="input"
          :type="inputType"
          :value="modelValue"
          :autocomplete="autocomplete"
          :required="required"
          :aria-invalid="hasError"
          :aria-describedby="hasError ? errorId : undefined"
          enterkeyhint="done"
          class="mt-1 h-9 w-full min-w-0 rounded-xl border bg-white px-3 text-sm font-normal text-navy focus-visible:outline-2 focus-visible:outline-blue"
          :class="hasError ? 'border-red' : 'border-sand'"
          @input="handleInput"
        >
        <p v-if="hasError" :id="errorId" class="mt-1 text-sm leading-5 font-normal text-red">{{ error }}</p>
      </template>
      <template v-else>
        <p class="text-base leading-6 font-semibold text-navy">{{ label }}</p>
        <!-- break-all: a long e-mail address has no spaces, so it may break anywhere instead of running out of the card -->
        <p v-if="hasValue" class="text-sm leading-5 font-normal break-all text-grey">{{ value }}</p>
        <p v-else class="text-sm leading-5 font-normal text-grey">{{ $t("profileInformation.notFilledIn") }}</p>
      </template>
    </div>
  </div>
</template>
