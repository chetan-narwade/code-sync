import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "url";
import { defineConfig, loadEnv } from "vite";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), "");
	const apiUrl = env.VITE_API_URL || env.VITE_BACKEND_URL;
	const socketUrl = env.VITE_SOCKET_URL || env.VITE_BACKEND_URL || apiUrl;

	if (mode === "production" && (!apiUrl || !socketUrl)) {
		throw new Error(
			"Production builds require VITE_API_URL and VITE_SOCKET_URL (or VITE_BACKEND_URL).",
		);
	}

	return {
		plugins: [react()],
		build: {
			chunkSizeWarningLimit: 1600,
			rollupOptions: {
				output: {
					manualChunks(id) {
						if (id.includes("node_modules")) {
							return id
								.toString()
								.split("node_modules/")[1]
								.split("/")[0]
								.toString();
						}
					},
				},
			},
		},
		resolve: {
			alias: [
				{
					find: "@",
					replacement: fileURLToPath(new URL("./src", import.meta.url)),
				},
			],
		},
		preview: {
			host: "0.0.0.0",
			port: 4173,
		},
		server: {
			open: true,
		},
	};
});
