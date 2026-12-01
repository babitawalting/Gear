<!-- app/components/settings/SettingsChoice.vue
     One setting with a few choices: a card with a title, a short explanation and the choices under it.
     The choices are the same sliding switch as "Overzicht / Archief" on the plans overview (ArchiveSwitch).
     Usage: <SettingsChoice v-model="$settings.state.pressFeedback" title="Tikfeedback" description="..."
                            :options="[{ value: 'darken', labelKey: 'settings.pressDarken' }, { value: 'shrink', labelKey: 'settings.pressShrink' }]" /> -->
<script lang="ts">
export default defineComponent({
  props: {
    // The chosen value. With v-model the parent passes this in as `modelValue`
    modelValue: { type: String, required: true },
    // The name of the setting and the line under it, in Dutch
    title: { type: String, required: true },
    description: { type: String, default: "" },
    // The choices: a list of { value, labelKey }. labelKey is the key of the text in app/locales
    options: { type: Array as PropType<{ value: string; labelKey: string }[]>, required: true },
  },
  // Tells the parent the new choice (this makes v-model work)
  emits: ["update:modelValue"],
});
</script>

<template>
  <div class="flex flex-col gap-3 rounded-xl border border-sand bg-white p-3 pl-4">
    <div class="flex flex-col">
      <span class="text-sm leading-5 font-semibold text-navy">{{ title }}</span>
      <span v-if="description" class="text-xs leading-4 font-normal text-grey">{{ description }}</span>
    </div>
    <!-- The title is also the name of the group of buttons for screen readers -->
    <ArchiveSwitch :model-value="modelValue" :options="options" :label="title" @update:model-value="$emit('update:modelValue', $event)" />
  </div>
</template>
