import axios from "axios";

export const api = axios.create({
  baseURL: "http://127.0.0.1:5000"
});

export function setToken(token) {
  api.defaults.headers.common["Authorization"] = token ? `Bearer ${token}` : "";
}
