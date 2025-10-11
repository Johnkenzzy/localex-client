// src/api/requests.js
import API from "../../api/axios";

/**
 * NOTE: backend expectations:
 * - GET /api/requests -> query: category, status, urgent, page, limit, me
 * - GET /api/requests/nearby -> query: lng, lat, radius, category, status, urgent, page, limit, me
 * - POST/PUT/DELETE -> protected, expects location as GeoJSON Point
 */

export const getRequests = async (params = {}) => {
  const res = await API.get("/requests", { params });
  return res.data;
};

export const getRequestById = async (id) => {
  const res = await API.get(`/requests/${id}`);
  return res.data;
};

export const createRequest = async (payload) => {
  const res = await API.post("/requests", payload);
  return res.data;
};

export const updateRequest = async (id, payload) => {
  const res = await API.patch(`/requests/${id}`, payload);
  return res.data;
};

export const deleteRequest = async (id) => {
  const res = await API.delete(`/requests/${id}`);
  return res.data;
};

export const getNearbyRequests = async (opts = {}) => {
  // backend expects lng & lat as top-level query params
  const params = {
    lng:
      opts.lng ?? (opts.location?.coordinates && opts.location.coordinates[0]),
    lat:
      opts.lat ?? (opts.location?.coordinates && opts.location.coordinates[1]),
    radius: opts.radius,
    category: opts.category,
    status: opts.status,
    urgent: opts.urgent,
    page: opts.page,
    limit: opts.limit,
    q: opts.q,
  };
  const res = await API.get("/requests/nearby", { params });
  return res.data;
};

export default {
  getRequests,
  getRequestById,
  createRequest,
  updateRequest,
  deleteRequest,
  getNearbyRequests,
};
