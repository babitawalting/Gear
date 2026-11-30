// app/utils/morphPath.ts
// Blends one SVG shape (and one color) into another, for the bubbles of BubbleBackground that flow from one page to the next.
// Nuxt auto-imports everything in app/utils, so components can use this without an import.
//
// An SVG path is a list of letters (what to draw) and numbers (where to draw it), for example
// "M394 262C394 375.218 310.496 467 207.488 467C...Z". Two bubbles from our Figma file use the same letters
// in the same order (M, then four times C, then Z), only the numbers differ. So to blend them we keep the letters
// and move every number a part of the way from its old value to its new value.

// Finds every number in a path, also negative ones ("-7") and decimals (".5", "310.496")
const numberPattern = /-?\d*\.?\d+(?:e-?\d+)?/g;

// amount 0 gives the `from` shape, 1 gives the `to` shape, 0.5 the shape exactly halfway, and so on.
// Both paths must have the same letters in the same order (the bubbles in BubbleBackground do)
export function morphPath(from: string, to: string, amount: number): string {
  const fromNumbers = (from.match(numberPattern) ?? []).map(Number);
  const toNumbers = (to.match(numberPattern) ?? []).map(Number);
  // Shapes that can't be blended just switch halfway, so nothing breaks
  if (fromNumbers.length !== toNumbers.length) {
    return amount < 0.5 ? from : to;
  }
  let index = 0;
  // replace() goes through the numbers of `from` one by one and puts the blended number in its place
  return from.replace(numberPattern, () => {
    const start = fromNumbers[index]!;
    const end = toNumbers[index]!;
    index++;
    // toFixed(2): two decimals are more than precise enough for the screen and keep the path short
    return (start + (end - start) * amount).toFixed(2);
  });
}

// Blends one color into another, written as "#E8F3F9". amount 0 gives `from`, 1 gives `to`.
// A color is three numbers (red, green, blue from 0 to 255), so we blend each number on its own
export function mixColor(from: string, to: string, amount: number): string {
  // "#E8F3F9" → [232, 243, 249]: every two letters after the # are one number written in base 16
  const toNumbers = (color: string) => [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16));
  const fromRgb = toNumbers(from);
  const toRgb = toNumbers(to);
  const mixed = fromRgb.map((value, index) => Math.round(value + (toRgb[index]! - value) * amount));
  return `rgb(${mixed.join(", ")})`;
}
