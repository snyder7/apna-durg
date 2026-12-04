import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/apna-durg/",
  plugins: [react()],
  server: { host: "0.0.0.0" },
});
