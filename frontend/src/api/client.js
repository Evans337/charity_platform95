import axios from "axios";

// Point this at your Django backend. Override with a .env file
// (VITE_API_URL=http://localhost:8000/api) if it runs elsewhere.
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const api = axios.create({ baseURL });

// Attach the JWT (if we have one) to every outgoing request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the token is invalid/expired, the backend returns 401, so clear it and
// the UI falls back to a logged-out state instead of looping on errors.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
    return Promise.reject(error);
  }
);

/**
 * Download a file from an authenticated endpoint. A plain <a href> can't send
 * the Authorization header, so we fetch the bytes with axios and save them.
 */
export async function downloadFile(path, params = {}, fallbackName = "download") {
  const res = await api.get(path, { params, responseType: "blob" });

  // Use the server's filename if it sent one (Content-Disposition header).
  const disposition = res.headers["content-disposition"] || "";
  const match = disposition.match(/filename="?([^";]+)"?/);
  const filename = match ? match[1] : fallbackName;

  const url = URL.createObjectURL(res.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default api;