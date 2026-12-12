import { constants, copyFile, readdir } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

// Next.js can write nested segment files on Windows while Link requests flat names.
// https://github.com/vercel/next.js/issues/85374
if (process.platform === "win32") {
  const output = fileURLToPath(new URL("../out/", import.meta.url));
  let added = 0;

  for (const file of await readdir(output, { recursive: true, withFileTypes: true })) {
    if (!file.isFile() || !file.name.endsWith(".txt")) continue;
    const source = join(file.parentPath ?? file.path, file.name);
    const parts = relative(output, source).split(sep);
    const segment = parts.findIndex(part => part.startsWith("__next."));
    if (segment < 0 || segment === parts.length - 1) continue;

    const destination = join(output, ...parts.slice(0, segment), parts.slice(segment).join("."));
    try {
      await copyFile(source, destination, constants.COPYFILE_EXCL);
      added += 1;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
  }

  if (added) console.log(`Added ${added} static route segment files for Windows.`);
}
