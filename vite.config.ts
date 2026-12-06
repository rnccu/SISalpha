import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // 範本頁：npm run build:spec
  build: {
    outDir: process.env.OUT ?? "dist",
    rollupOptions: process.env.ENTRY ? { input: process.env.ENTRY } : undefined,
  },
});
