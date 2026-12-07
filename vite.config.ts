import { defineConfig } from "vite";
import fs from "node:fs";
const entries = JSON.parse(fs.readFileSync("content/entries.json", "utf8"));
const demos = JSON.parse(fs.readFileSync("content/demo-findings.json", "utf8"));
export default defineConfig({
  server: {
    fs: {
      deny: ["**/.git/**", "**/workspace/**", "**/verification/**", "**/.env*"],
    },
  },
  build: {
    rollupOptions: {
      input: [
        "index.html",
        ...entries.map((e: { slug: string }) => `bai/${e.slug}/index.html`),
        ...demos.map(
          (e: { slug: string }) => `thu-nghiem/${e.slug}/index.html`,
        ),
      ],
    },
  },
});
