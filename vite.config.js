import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // In development, /api goes to the optional contact backend.
  // host: true also prints a "Network" link, for opening the site on a phone on the same Wi-Fi.
  server: { host: true, port: 5173, proxy: { "/api": "http://localhost:5000" } },
  build: { chunkSizeWarningLimit: 1200 },
});
