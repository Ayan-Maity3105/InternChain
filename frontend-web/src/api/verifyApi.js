import axios from "axios";
import axiosInstance from "./axiosInstance";

// Public endpoint. Plain axios on purpose: no JWT header, and no
// 401 -> /login redirect from the shared interceptor.
export const verifyCertificate = (hash) =>
  axios.get(`${axiosInstance.defaults.baseURL}/certificate/verify`, { params: { hash } });