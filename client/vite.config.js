import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiUrl = env.VITE_API_URL || "http://localhost:4000";

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        // Local dev proxy — in production the client calls VITE_API_URL directly
        "/api": { target: apiUrl, changeOrigin: true, secure: false },
        "/socket.io": { target: apiUrl, changeOrigin: true, secure: false, ws: true },
      },
    },
  };
});
