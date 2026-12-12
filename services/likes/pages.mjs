import { readdirSync, writeFileSync } from "node:fs";

const files = readdirSync(new URL("../../content/articles/", import.meta.url));
const pages = ["home", "about", ...files.filter(file => file.endsWith(".md")).map(file => "blog/" + file.slice(0, -3))];
writeFileSync(new URL("./pages.generated.json", import.meta.url), JSON.stringify(pages.sort()));
