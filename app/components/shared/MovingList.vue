<!-- app/components/shared/MovingList.vue
     A list (<ul>) whose items move smoothly to their new place when the order changes, for example after "Sorteren",
     a category filter or the search field. Without it the items would jump to their new place at once.
     - items that stay in the list glide from their old place to their new place
     - items that come into the list fade in
     - items that leave the list fade out where they are, while the others slide into the gap
     The animation classes ("list-...") are in app/assets/css/main.css.
     Usage: give it the classes a <ul> would get, and put <li> items with a :key inside:
     <MovingList class="flex flex-col gap-4">
       <li v-for="document in documents" :key="document.id">...</li>
     </MovingList> -->
<script lang="ts">
// The place of every item when the list starts to change: its distance from the top and left of the list and its width.
// A WeakMap is a list that uses the item itself as the key, and forgets an item by itself when it is gone
const savedPlaces = new WeakMap<Element, { top: number; left: number; width: number }>();
// The lists that have already written down their places for the change that is happening now (see keepInPlace).
// This is not in data() on purpose: changing a data() value would make Vue draw the list again in the middle of
// the animation, and then the other items would jump instead of glide
const measuredLists = new WeakSet<Element>();

export default defineComponent({
  methods: {
    // Vue calls this when an item starts to leave the list. The leaving item is taken out of the list
    // (position: absolute, see "list-leave-active" in main.css), so the other items can already slide into its place.
    // We pin it to the place where it was, so it fades out right there instead of jumping to the top of the list.
    keepInPlace(element: Element) {
      // When several items leave at once, Vue takes them out one after the other. As soon as the first one is out,
      // the items under it move up, so measuring them one by one would pin them too high.
      // So the first leaving item writes down the places of all items at once, before any of them is taken out.
      // offsetTop / offsetLeft / offsetWidth: the place and width inside the list, in pixels
      const list = this.$el as HTMLElement;
      if (!measuredLists.has(list)) {
        for (const child of list.children) {
          const item = child as HTMLElement;
          savedPlaces.set(item, { top: item.offsetTop, left: item.offsetLeft, width: item.offsetWidth });
        }
        measuredLists.add(list);
        // requestAnimationFrame runs on the next frame, when Vue is done with this change: the next change measures again
        requestAnimationFrame(() => {
          measuredLists.delete(list);
        });
      }
      const place = savedPlaces.get(element);
      if (place) {
        const item = element as HTMLElement;
        item.style.top = `${place.top}px`;
        item.style.left = `${place.left}px`;
        item.style.width = `${place.width}px`;
      }
    },
  },
});
</script>

<template>
  <!-- <TransitionGroup> is Vue's way to animate a list. Every item needs its own :key, so Vue knows which item went where.
       tag="ul": it becomes a <ul>. name="list": the CSS classes start with "list-".
       relative: leaving items are placed inside this list (see keepInPlace) -->
  <TransitionGroup tag="ul" name="list" class="relative" @before-leave="keepInPlace">
    <slot />
  </TransitionGroup>
</template>
