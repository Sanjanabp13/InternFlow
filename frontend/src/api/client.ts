import axios from "axios";
import { useAuth } from "../store/auth";

export const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((config) => {
  const token = useAuth.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const status = err?.response?.status;
    const msg: string = err?.response?.data?.msg || "";
    const jwtBroken =
      status === 401 ||
      (status === 422 &&
        /signature verification failed|not enough segments|invalid header|invalid token|missing|expired/i.test(msg));
    if (jwtBroken) {
      useAuth.getState().logout();
      if (typeof window !== "undefined" && window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);
