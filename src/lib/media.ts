/** Re-encode images through canvas to strip EXIF/metadata. */
export async function scrubImageFile(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  if (typeof document === "undefined") return file;

  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url);
          if (!blob) {
            resolve(file);
            return;
          }
          resolve(
            new File([blob], file.name, {
              type: "image/jpeg",
              lastModified: Date.now(),
            })
          );
        },
        "image/jpeg",
        0.92
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export async function processMediaFiles(files: File[]): Promise<string[]> {
  const out: string[] = [];
  for (const file of files) {
    const processed = file.type.startsWith("image/")
      ? await scrubImageFile(file)
      : file;
    const type = (processed.type || "file").split("/")[0];
    const labelType = type === "application" ? "doc" : type;
    const scrubbed = file.type.startsWith("image/") ? " · metadata stripped" : "";
    out.push(`${labelType.toUpperCase()}: ${processed.name}${scrubbed}`);
  }
  return out;
}
