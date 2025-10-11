// fea/request/hooks/useRequests.js
import { useState, useCallback } from "react";
import * as api from "../api";

const defaultPageSize = 10;

function toTruthyString(val) {
  if (val === undefined || val === null) return undefined;
  return val === true ? "true" : val === false ? "false" : String(val);
}

function ensureGeoPoint(locationLike) {
  if (!locationLike) return undefined;

  // Case 1: Already a valid GeoJSON Point
  if (
    locationLike.type === "Point" &&
    Array.isArray(locationLike.coordinates) &&
    locationLike.coordinates.length === 2
  ) {
    return {
      type: "Point",
      coordinates: [
        Number(locationLike.coordinates[0]),
        Number(locationLike.coordinates[1]),
      ],
      address: locationLike.address || "",
    };
  }

  // Case 2: If locationLike has lat/lng (plain format)
  if (
    typeof locationLike.lat === "number" &&
    typeof locationLike.lng === "number"
  ) {
    return {
      type: "Point",
      coordinates: [Number(locationLike.lng), Number(locationLike.lat)],
      address: locationLike.address || "",
    };
  }

  // Case 3: Only address provided — valid but without coordinates
  if (
    typeof locationLike.address === "string" &&
    locationLike.address.trim() !== ""
  ) {
    return { type: "Point", address: locationLike.address.trim() };
  }

  // Nothing valid
  return undefined;
}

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

  console.warn("Unexpected response format:", d);
  return { items: [], meta: metaDefaults };
}

export default function useRequests(opts = {}) {
  const initialLimit = opts.pageSize ?? defaultPageSize;

  const [requests, setRequests] = useState([]);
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

  /** Fetch all (filtered) requests */
  const fetchRequests = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getRequests({ ...params });
      const { items, meta } = parsePaginatedResponse(res);
      setRequests(items);
      setPagination(meta);
      setPage(meta.page);
      return { items, meta };
    } catch (err) {
      console.error("❌ Error fetching requests:", err);
      setError(err);
      return { items: [], meta: {} };
    } finally {
      setLoading(false);
    }
  }, []);

  /** Fetch nearby requests */
  const fetchNearby = useCallback(
    async ({
      lat,
      lng,
      radius = 5000,
      page: pPage = 1,
      limit: pLimit = limit,
      category,
      status,
      urgent,
      q,
    } = {}) => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.getNearbyRequests({
          lat,
          lng,
          radius,
          page: pPage,
          limit: pLimit,
          category,
          status,
          urgent: urgent === undefined ? undefined : toTruthyString(urgent),
          q,
        });

        const { items, meta } = parsePaginatedResponse(res);
        setRequests(items);
        setPagination(meta);
        setPage(meta.page ?? pPage);
      } catch (err) {
        console.error("❌ Error fetching nearby requests:", err);
        setError(err);
      } finally {
        setLoading(false);
      }
    },
    [limit]
  );

  /** Get one request */
  const getRequest = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getRequestById(id);
      return res.data;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /** Create new request */
  const createRequest = useCallback(async (payload = {}) => {
    setLoading(true);
    setError(null);
    try {
      const gp = ensureGeoPoint(payload.location);
      if (!gp)
        throw new Error(
          "Invalid location. Provide {lat, lng} or GeoJSON Point."
        );
      const body = { ...payload, location: gp };
      return await api.createRequest(body);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /** Update request */
  const updateRequest = useCallback(async (id, payload = {}) => {
    setLoading(true);
    setError(null);
    try {
      const body = { ...payload };
      if (payload.location) {
        const gp = ensureGeoPoint(payload.location);
        if (!gp)
          throw new Error(
            "Invalid location. Provide {lat, lng} or GeoJSON Point."
          );
        body.location = gp;
      }
      return await api.updateRequest(id, body);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /** Delete request */
  const removeRequest = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      return await api.deleteRequest(id);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    requests,
    loading,
    error,
    page,
    limit,
    pagination,
    setPage,
    setRequests,
    fetchRequests,
    fetchNearby,
    getRequest,
    createRequest,
    updateRequest,
    removeRequest,
  };
}
