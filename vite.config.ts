import pandacss from "@pandacss/vite";
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [pandacss(), reactRouter()],
  resolve: { tsconfigPaths: true },
  // Pre-bundle these up front. Otherwise Vite discovers them on the first
  // visit to /builder, re-optimizes, and the page can load two copies of React.
  optimizeDeps: {
    include: ["@ark-ui/react/dialog", "@ark-ui/react/portal", "@ark-ui/react/tabs", "zustand", "zustand/middleware", "zod"],
  },
});
