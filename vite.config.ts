import { copyFileSync, globSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

const server = { host: "0.0.0.0", port: 26007, strictPort: true };

export default defineConfig({
  base: "./",
  build: { copyPublicDir: false },
  plugins: [
    react(),
    {
      name: "castellum-public-assets",
      apply: "build",
      writeBundle({ dir }) {
        if (!dir) throw new Error("Missing site output directory");
        // Keep the original art, alternate menu stems and working files out of the site.
        const assets = globSync(
          [
            "manifest.webmanifest",
            "works/*.{webp,woff2,svg}",
            "works/*-LICENSE.txt",
            "sprites/**/*.png",
            "audio/**/*.ogg",
          ],
          { cwd: "public", exclude: ["audio/menu/{pulse1,pulse2,triangle}.ogg"] }
        );
        for (const asset of assets) {
          const target = join(dir, asset);
          mkdirSync(dirname(target), { recursive: true });
          copyFileSync(join("public", asset), target);
        }
      },
    },
  ],
  server: {
    ...server,
    watch: {
      ignored: ["**/playwright-report/**", "**/test-results/**"],
    },
  },
  preview: server,
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}", "tooling/**/*.test.ts"],
    coverage: {
      provider: "v8",
      thresholds: {
        statements: 78,
        branches: 60,
        functions: 78,
        lines: 81,
        "src/game/engine/commandPolicy.ts": {
          statements: 55,
          branches: 45,
          functions: 70,
          lines: 55,
        },
        "src/game/engine/commands.ts": {
          statements: 50,
          branches: 40,
          functions: 50,
          lines: 50,
        },
        "src/game/engine/phaseModel.ts": { 100: true },
        "src/game/engine/stateValidation.ts": {
          statements: 80,
          branches: 75,
          functions: 90,
          lines: 80,
        },
        "src/game/persistence/saveCodec.ts": {
          statements: 90,
          branches: 70,
          functions: 90,
          lines: 90,
        },
      },
    },
  },
});
