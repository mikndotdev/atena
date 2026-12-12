import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Reads .env locally and the Docker build args in CI; NITRO_LOGTO_* can still override at runtime.
  const env = loadEnv(mode, process.cwd(), "VITE_");
  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: "serve",
    },
    plugins: [
      react({ compiler: true }),
      tailwindcss(),
      nitro({
        serverDir: "./server",
        preset: "bun",
        runtimeConfig: {
          logtoEndpoint: env.VITE_LOGTO_ENDPOINT,
          logtoApiResource: env.VITE_LOGTO_API_RESOURCE,
        },
      }),
    ],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
  };
});
