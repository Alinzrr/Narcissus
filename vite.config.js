import { defineConfig } from "vite";

export default defineConfig({
	base: "/Narcissus/",
	build: {
		target: "es2022",
		chunkSizeWarningLimit: 900,
	},
});
