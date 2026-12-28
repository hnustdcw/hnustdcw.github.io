// Run with node scripts/column-thumbnails.mjs after updating the original artwork.
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("../public/", import.meta.url));
const output = join(root, "images/columns");
await mkdir(output, { recursive: true });

// CardCover is 64 CSS pixels wide (48 on the desktop). Keep detail at 3× DPR.
for (const file of ["mint-research-notebook.webp", "model-landscape.webp", "desktop-notebook.webp"]) {
  await sharp(join(root, file))
    .resize(192, 192, { fit: "cover", position: "center" })
    .webp({ quality: 85, effort: 5 })
    .toFile(join(output, file));
}
