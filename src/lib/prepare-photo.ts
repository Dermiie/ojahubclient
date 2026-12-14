// Gets a photo ready for upload: centre-crops it to 4:3, shrinks it and saves it as a JPEG.
// This way every product photo has the same shape.

// the size we save every photo at
const WIDTH = 1200;
const HEIGHT = 900;

export async function preparePhoto(file: File): Promise<File> {
  // only pictures are changed, anything else is left for the page to check
  if (!file.type.startsWith("image/")) return file;

  try {
    const picture = await createImageBitmap(file);

    // the biggest 4:3 piece we can cut from the middle of the picture
    const ratio = WIDTH / HEIGHT;
    let cropWidth = picture.width;
    let cropHeight = picture.height;
    if (picture.width / picture.height > ratio) {
      cropWidth = picture.height * ratio;
    } else {
      cropHeight = picture.width / ratio;
    }
    const cropX = (picture.width - cropWidth) / 2;
    const cropY = (picture.height - cropHeight) / 2;

    // a small photo is not made bigger
    const scale = Math.min(1, cropWidth / WIDTH);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(WIDTH * scale);
    canvas.height = Math.round(HEIGHT * scale);

    const context = canvas.getContext("2d");
    if (!context) return file;
    // a white background, so a see-through PNG does not turn black
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(
      picture,
      cropX,
      cropY,
      cropWidth,
      cropHeight,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    picture.close();

    // save it as a JPEG
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85),
    );
    if (!blob) return file;

    const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
    return new File([blob], name, { type: "image/jpeg" });
  } catch {
    // if the browser cannot read it, send it as it is, the page will check it
    return file;
  }
}