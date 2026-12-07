const localBackendUrl = import.meta.env.DEV ? "http://localhost:3000" : "";
const legacyBackendUrl = import.meta.env.VITE_BACKEND_URL;

function normalizeUrl(url) {
	return url.replace(/\/+$/, "");
}

export const API_BASE_URL = normalizeUrl(
	import.meta.env.VITE_API_URL || legacyBackendUrl || localBackendUrl,
);
export const SOCKET_URL = normalizeUrl(
	import.meta.env.VITE_SOCKET_URL || legacyBackendUrl || API_BASE_URL,
);

if (!API_BASE_URL || !SOCKET_URL) {
	throw new Error("Set VITE_API_URL and VITE_SOCKET_URL to the deployed backend URL.");
}
