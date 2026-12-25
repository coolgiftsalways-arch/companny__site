import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import sitePages from "./plugins/pages.js";

export default defineConfig({
  plugins: [react(), tailwindcss(), sitePages()],
  // host: true also prints a "Network" link, for opening the site on a phone on the same Wi-Fi.
  server: { host: true, port: 5173 },
  build: { chunkSizeWarningLimit: 1200 },
});
