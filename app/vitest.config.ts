import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
    // Modules importing the Sanity client need a project id; no request is made.
    env: { NEXT_PUBLIC_SANITY_PROJECT_ID: "test" },
  },
});
