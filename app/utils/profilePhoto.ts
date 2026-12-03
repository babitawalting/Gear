// app/utils/profilePhoto.ts
// Turns the picture the user picked into a small square image for the round avatar.
// Nuxt auto-imports everything in app/utils, so a component can call makeProfilePhoto(file) without an import.
//
// A photo from a phone is often 3 to 10 MB. The browser storage (localStorage) only holds about 5 MB in total,
// so the picture is made small first: a square of 256 x 256 pixels, saved as a JPEG of about 20 to 40 kB.
// That is still sharp in the biggest avatar (70 px, also on screens with 3x pixels).

// The width and height of the saved picture, in pixels
const photoSize = 256;

// Reads the file, cuts the biggest square out of the middle (like object-cover: the picture keeps its proportions and
// fills the circle) and returns it as a data URL ("data:image/jpeg;base64,..."). Throws an error when the file is not
// an image the browser can read, so the caller can show a message.
// async/await: loading a picture takes a moment, `await` waits for it without freezing the page
export async function makeProfilePhoto(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Not an image");
  }

  // URL.createObjectURL gives a temporary address for the file, so an <img> can load it
  const fileUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = fileUrl;
    // decode() waits until the picture is loaded. It fails when the file is broken or a type the browser can't show
    await image.decode();

    // The biggest square that fits in the picture, taken from the middle
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const left = (image.naturalWidth - side) / 2;
    const top = (image.naturalHeight - side) / 2;

    // A <canvas> is an empty picture we can draw on. Draw the square on it, scaled down to photoSize
    const canvas = document.createElement("canvas");
    canvas.width = photoSize;
    canvas.height = photoSize;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas not available");
    context.drawImage(image, left, top, side, side, 0, 0, photoSize, photoSize);

    // JPEG with quality 0.85: small file, no visible loss at this size
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    // Free the temporary address again (finally runs also when something went wrong)
    URL.revokeObjectURL(fileUrl);
  }
}
