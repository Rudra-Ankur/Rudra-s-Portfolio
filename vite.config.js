import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base must match the GitHub repo name exactly (capitals included).
export default defineConfig({ plugins: [react()], base: "/My-Portfolio/" });
