import { useState, useCallback } from "react";
import * as api from "../api";
import { ALLOWED_STATUSES } from "../constants";

const defaultPageSize = 10;

/** Utility — ensure status string */
function toStatusString(val) {
  if (!val) return undefined;
  const normalized = String(val).toLowerCase();
  return ALLOWED_STATUSES.includes(normalized) ? normalized : undefined;
}

/** Parse paginated response from backend */
function parsePaginatedResponse(d = {}) {
  const metaDefaults = {
    total: 0,
    page: 1,
    limit: defaultPageSize,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  };

  if (Array.isArray(d.data) && typeof d.pagination === "object") {
    return { items: d.data, meta: { ...metaDefaults, ...d.pagination } };
  }

  console.warn("Unexpected volunteer response format:", d);
  return { items: [], meta: metaDefaults };
}

/**
 * useVolunteers hook
 * Handles fetching, creating, updating, and cancelling volunteer entries
 */
export default function useVolunteers(opts = {}) {
  const initialLimit = opts.pageSize ?? defaultPageSize;

  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(initialLimit);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: initialLimit,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  /** Fetch all volunteers (with filters, pagination) */
  const fetchVolunteers = useCallback(
    async (params = {}) => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.getAllVolunteers({
          ...params,
          page: params.page ?? page,
          limit: params.limit ?? limit,
          status: toStatusString(params.status),
        });
        const { items, meta } = parsePaginatedResponse(res);
        setVolunteers(items);
        setPagination(meta);
        setPage(meta.page);
        return { items, meta };
      } catch (err) {
        console.error("❌ Error fetching volunteers:", err);
        setError(err);
        return { items: [], meta: {} };
      } finally {
        setLoading(false);
      }
    },
    [page, limit]
  );

  /** Get one volunteer by ID */
  const getVolunteer = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getVolunteerById(id);
      return res;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /** Volunteer for a request */
  const createVolunteer = useCallback(async (payload = {}) => {
    setLoading(true);
    setError(null);
    try {
      if (!payload.requestId) throw new Error("Request ID is required");
      return await api.createVolunteer(payload);
    } catch (err) {
      console.error("❌ Error creating volunteer:", err);
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /** Update volunteer status */
  const updateVolunteerStatus = useCallback(async (id, status) => {
    setLoading(true);
    setError(null);
    try {
      const normalized = toStatusString(status);
      if (!normalized)
        throw new Error(
          "Invalid status. Must be pending, accepted, rejected, cancelled, or completed."
        );
      return await api.updateVolunteerStatus(id, { status: normalized });
    } catch (err) {
      console.error("❌ Error updating volunteer status:", err);
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /** Cancel volunteer */
  const cancelVolunteer = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      return await api.cancelVolunteer(id);
    } catch (err) {
      console.error("❌ Error cancelling volunteer:", err);
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    volunteers,
    loading,
    error,
    page,
    limit,
    pagination,
    setPage,
    setVolunteers,
    fetchVolunteers,
    getVolunteer,
    createVolunteer,
    updateVolunteerStatus,
    cancelVolunteer,
  };
}
