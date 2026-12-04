import { defineConfig } from "vite";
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
        "bai/skill-co-thuc-su-giup-agent/index.html",
        "bai/cham-hai-luot-chay/index.html",
      ],
    },
  },
});
