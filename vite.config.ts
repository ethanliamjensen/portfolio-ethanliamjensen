import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  base: "/portfolio-ethanliamjensen/",
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      input: {
        // Portfólio
        main: path.resolve(__dirname, "index.html"),
        // Demo interativa (React + TypeScript) publicada em /demo/
        demo: path.resolve(__dirname, "demo/index.html"),
      },
    },
  },
});
