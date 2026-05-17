import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({
  baseURL: API,
  headers: { "Content-Type": "application/json" },
});

export const getStats = () => api.get("/stats").then((r) => r.data);
export const listTenders = (params) =>
  api.get("/tenders", { params }).then((r) => r.data);
export const getTender = (id) => api.get(`/tenders/${id}`).then((r) => r.data);
export const getTenderDocs = (id) =>
  api.get(`/tenders/${id}/documents`).then((r) => r.data);
export const getTenderEvents = (id) =>
  api.get(`/tenders/${id}/events`).then((r) => r.data);
export const getFacets = () => api.get("/tenders/facets").then((r) => r.data);
export const summarizeTender = (id) =>
  api.post(`/tenders/${id}/summarize`).then((r) => r.data);
export const listSources = () => api.get("/sources").then((r) => r.data);
export const getSource = (id) => api.get(`/sources/${id}`).then((r) => r.data);
export const submitAlertInterest = (payload) =>
  api.post("/alerts-interest", payload).then((r) => r.data);

// Admin
export const adminOverview = () =>
  api.get("/admin/overview").then((r) => r.data);
export const adminListSources = () =>
  api.get("/admin/sources").then((r) => r.data);
export const adminRunSource = (id) =>
  api.post(`/admin/sources/${id}/run`).then((r) => r.data);
export const adminListRuns = (params) =>
  api.get("/admin/scraper-runs", { params }).then((r) => r.data);
export const adminGetRun = (id) =>
  api.get(`/admin/scraper-runs/${id}`).then((r) => r.data);
export const adminReviewQueue = (params) =>
  api.get("/admin/review-queue", { params }).then((r) => r.data);
export const adminApproveReview = (id) =>
  api.post(`/admin/review-queue/${id}/approve`).then((r) => r.data);
export const adminDismissReview = (id) =>
  api.post(`/admin/review-queue/${id}/dismiss`).then((r) => r.data);
export const adminDocuments = (params) =>
  api.get("/admin/documents", { params }).then((r) => r.data);
export const adminDuplicates = () =>
  api.get("/admin/duplicates").then((r) => r.data);
export const adminParserDebugger = () =>
  api.get("/admin/parser-debugger").then((r) => r.data);
export const adminAlertsInterest = () =>
  api.get("/admin/alerts-interest").then((r) => r.data);
