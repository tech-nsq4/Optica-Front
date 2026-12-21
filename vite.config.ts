import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: 3001,
    proxy: {
      "/proxy-api": {
        target: "https://optic-app.nasaq4.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/proxy-api/, ""),
        secure: true,
      },
    },
  },
});
