import axios from "axios";
import axiosInstance from "./axiosInstance";

// Public endpoint. Plain axios on purpose: no JWT header, and no
// 401 -> /login redirect from the shared interceptor.
export const verifyCertificate = (hash) =>
  axios.get(`${axiosInstance.defaults.baseURL}/certificate/verify`, { params: { hash } });

// The backend answers HTTP 200 with VerificationResponse(valid, message, certificate)
export const parseVerification = (body) => {
  const certificate =
    body?.certificate ?? Object.values(body || {}).find((v) => v && typeof v === "object") ?? null;
  return {
    verified: !!certificate && body?.valid !== false,
    message: body?.message || "",
    certificate,
  };
};