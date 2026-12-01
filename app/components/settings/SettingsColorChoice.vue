<!-- app/components/settings/SettingsColorChoice.vue
     The setting "Kleur van de app": a card with a title, a short explanation and a round button for every color theme.
     The chosen color has a white check in it and a ring around it. The name of each color is under its circle.
     The themes are listed in app/utils/colorThemes.ts, the colors themselves are set in app/assets/css/main.css.
     role="radiogroup" with role="radio" buttons tells screen readers that only one color can be chosen.
     Usage: <SettingsColorChoice v-model="$settings.state.colorTheme" /> -->
<script lang="ts">
export default defineComponent({
  props: {
    // The chosen theme ("blue", "red", ...). With v-model the parent passes this in as `modelValue`
    modelValue: { type: String, required: true },
  },
  // Tells the parent the new color (this makes v-model work)
  emits: ["update:modelValue"],
  data() {
    return {
      // colorThemes comes from app/utils/colorThemes.ts (auto-imported by Nuxt)
      themes: colorThemes,
    };
  },
});
</script>

<template>
  <div class="flex flex-col gap-3 rounded-xl border border-sand bg-white p-3 pl-4">
    <div class="flex flex-col">
      <span id="settings-color-title" class="text-sm leading-5 font-semibold text-navy">{{ $t("settings.color") }}</span>
      <span class="text-xs leading-4 font-normal text-grey">{{ $t("settings.colorText") }}</span>
    </div>
    <!-- grid-cols-5: the five colors share the width of the card evenly -->
    <div role="radiogroup" aria-labelledby="settings-color-title" class="grid grid-cols-5 gap-1">
      <button
        v-for="theme in themes"
        :key="theme.value"
        type="button"
        role="radio"
        :aria-checked="modelValue === theme.value"
        class="flex min-h-11 flex-col items-center gap-1 rounded-xl py-1 text-xs leading-4 font-normal focus-visible:outline-2 focus-visible:outline-blue"
        :class="modelValue === theme.value ? 'text-navy' : 'text-grey'"
        @click="$emit('update:modelValue', theme.value)"
      >
        <!-- The circle shows the theme's own color (not the current one), so the color is set with :style.
             ring-2 + ring-offset-2: a ring with a little white space around the chosen circle -->
        <span
          aria-hidden="true"
          class="flex size-9 items-center justify-center rounded-full"
          :class="modelValue === theme.value ? 'ring-2 ring-navy ring-offset-2 ring-offset-white' : ''"
          :style="{ backgroundColor: theme.accent }"
        >
          <IconDisplay v-if="modelValue === theme.value" name="check" class="size-4 text-white" />
        </span>
        {{ $t(`colors.${theme.value}`) }}
      </button>
    </div>
  </div>
</template>
