import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import useRequests from "../hooks/useRequests";
import { ALLOWED_CATEGORIES, ALLOWED_STATUSES } from "../constants";
import { timeAgo } from "../../../utils/utilities";
import useVolunteers from "../../volunteer/hooks/useVolunteer";
import toast from "react-hot-toast";
import { getCurrentUser } from "../../auth/api";
import { MessageButton } from "../components/MessageButton";

export default function RequestExplorePage() {
  const {
    requests,
    loading,
    error,
    pagination,
    setPage,
    fetchRequests,
    fetchNearby,
  } = useRequests({ pageSize: 12 });
  const navigate = useNavigate();

  // Filters
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [urgent, setUrgent] = useState("");

  // Nearby/geolocation
  const [nearby, setNearby] = useState(false);
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [radius, setRadius] = useState(5000);
  const [geoError, setGeoError] = useState("");
  const [fetchingLocation, setFetchingLocation] = useState(false);
  const {
    createVolunteer,
    // fetchVolunteers,
    cancelVolunteer,
    // loading: volunteering,
    // error: volunteerError,
  } = useVolunteers();
  const [userVolunteers, setUserVolunteers] = useState([]);
  const [volunteeringRequestId, setVolunteeringRequestId] = useState(null);

  const storedUser = localStorage.getItem("authUser");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;

  // Pagination
  const {
    page: currentPage = 1,
    totalPages = 1,
    hasPrevPage = false,
    hasNextPage = false,
  } = pagination || {};

  const safeUrgent = (val) =>
    val === ""
      ? undefined
      : val === "true"
      ? true
      : val === "false"
      ? false
      : undefined;

  const formatStatusLabel = (s) =>
    !s ? "unknown" : String(s).replace(/_/g, " ");

  // Core fetch logic
  const runFilters = useCallback(
    async ({ page = 1, useNearby = nearby } = {}) => {
      const filter = {
        q: search.trim() || undefined,
        category: category || undefined,
        status: status || undefined,
        urgent: safeUrgent(urgent),
        page,
      };
      try {
        if (useNearby && lat && lng) {
          await fetchNearby({
            lat: Number(lat),
            lng: Number(lng),
            radius: Number(radius) || 5000,
            ...filter,
          });
        } else {
          await fetchRequests(filter);
        }
        setPage(page);
      } catch (err) {
        console.error("Fetch failed:", err);
      }
    },
    [
      nearby,
      lat,
      lng,
      radius,
      search,
      category,
      status,
      urgent,
      fetchNearby,
      fetchRequests,
      setPage,
    ]
  );

  // Initial load
  useEffect(() => {
    runFilters({ page: 1 });
  }, [runFilters]);

  // Re-run when filters (except search) change
  useEffect(() => {
    runFilters({ page: 1 });
  }, [category, status, urgent, nearby, lat, lng, radius, runFilters]);

  // Debounce search
  useEffect(() => {
    const timeout = setTimeout(() => {
      runFilters({ page: 1 });
    }, 400);
    return () => clearTimeout(timeout);
  }, [search, runFilters]);

  // Load user's volunteered requests
  useEffect(() => {
    const loadUserVolunteers = async () => {
      try {
        const res = (await getCurrentUser()).user;
        const volunteers = res.volunteeredFor || [];
        setUserVolunteers(volunteers);
      } catch (err) {
        console.error("Failed to load volunteers:", err);
        setUserVolunteers([]);
      }
    };

    loadUserVolunteers();
  }, []);

  const hasVolunteered = useCallback(
    (reqId) =>
      Array.isArray(userVolunteers) &&
      userVolunteers.some((v) => v.request?._id === reqId),
    [userVolunteers]
  );

  const refreshUserVolunteers = async () => {
    try {
      const res = (await getCurrentUser()).user;
      setUserVolunteers(res.volunteeredFor || []);
    } catch (err) {
      console.error("Failed to refresh volunteers:", err);
    }
  };

  // Handle volunteering actions
  const handleVolunteer = async (requestId) => {
    try {
      setVolunteeringRequestId(requestId);
      // Optimistic UI
      setUserVolunteers((prev) => [
        ...(Array.isArray(prev) ? prev : []),
        { request: { _id: requestId } },
      ]);

      await createVolunteer({ requestId });
      toast.success("✅ You’ve successfully volunteered!");

      await refreshUserVolunteers();
    } catch (err) {
      toast.error(err?.response?.data?.message || "❌ Could not volunteer.");
      // rollback optimistic update
      setUserVolunteers((prev) =>
        prev.filter((v) => v.request?._id !== requestId)
      );
    } finally {
      setVolunteeringRequestId(null);
    }
  };

  const handleCancelVolunteer = async (reqId) => {
    try {
      setVolunteeringRequestId(reqId);
      await cancelVolunteer(reqId);
      toast.success("Volunteer cancelled successfully");

      // Optimistic UI
      setUserVolunteers((prev) => prev.filter((v) => v.request?._id !== reqId));

      await refreshUserVolunteers();
    } catch (err) {
      toast.error(err.message || "Failed to cancel volunteer");
    } finally {
      setVolunteeringRequestId(null);
    }
  };

  // Get user location
  const getLocation = () => {
    setGeoError("");
    if (!navigator.geolocation) {
      setGeoError("Geolocation not supported by your browser.");
      return;
    }
    setFetchingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setFetchingLocation(false);
        runFilters({ page: 1, useNearby: true });
      },
      (err) => {
        setFetchingLocation(false);
        setGeoError(err.message || "Failed to get location.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const clearLocation = async () => {
    setLat("");
    setLng("");
    setGeoError("");
    setNearby(false);
    await runFilters({ page: 1, useNearby: false });
  };

  const handlePageChange = async (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;
    await runFilters({ page: newPage, useNearby: nearby });
  };

  return (
    <div className="p-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-text">Explore Requests</h1>
        <Link
          to="/requests/new"
          className="inline-block px-4 py-2 rounded-lg font-medium bg-brand text-white hover:bg-brand-dark transition"
        >
          + New Request
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-4 rounded-xl shadow-sm mb-6 bg-bg border border-border">
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search requests..."
            className="input border border-border bg-bg text-text"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input border border-border bg-bg text-text"
          >
            <option value="">All Categories</option>
            {ALLOWED_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="input border border-border bg-bg text-text"
          >
            <option value="">All Statuses</option>
            {ALLOWED_STATUSES.map((s) => (
              <option key={s} value={s}>
                {formatStatusLabel(s)}
              </option>
            ))}
          </select>
          <select
            value={urgent}
            onChange={(e) => setUrgent(e.target.value)}
            className="input border border-border bg-bg text-text"
          >
            <option value="">Urgency</option>
            <option value="true">Urgent</option>
            <option value="false">Not Urgent</option>
          </select>
          <label className="flex items-center gap-2 text-sm text-text cursor-pointer">
            <input
              type="checkbox"
              checked={nearby}
              onChange={(e) => {
                const checked = e.target.checked;
                setNearby(checked);
                if (checked && !lat && !lng) getLocation();
              }}
              className="accent-brand"
            />
            Nearby only
          </label>
        </div>

        {nearby && (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={getLocation}
                disabled={fetchingLocation}
                className="px-3 py-1 rounded-md border border-border text-text hover:bg-muted/10 transition"
              >
                {fetchingLocation ? "Locating..." : "Use my location"}
              </button>
              <button
                type="button"
                onClick={clearLocation}
                className="px-3 py-1 rounded-md border border-border text-text hover:bg-muted/10 transition"
              >
                Clear location
              </button>
              {geoError && (
                <div className="text-sm text-error-text ml-2">{geoError}</div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                min={100}
                max={50000}
                step={100}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="input w-36 border border-border bg-bg text-text"
              />
              <span className="text-sm text-muted">radius (meters)</span>
            </div>
          </div>
        )}
      </div>

      {/* Error / Empty / Loading */}
      {error && (
        <div className="bg-error-bg text-error-text p-3 rounded-lg mb-4 text-sm">
          {error.message || "Failed to fetch requests"}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-10 text-muted">
          <svg
            className="animate-spin h-6 w-6 mr-2 text-brand"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v8z"
            />
          </svg>
          Loading requests...
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center text-muted py-12">No requests found.</div>
      ) : (
        <>
          {/* Results */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {requests.map((req) => {
              const postedAgo = timeAgo(req.createdAt || req.created_at);
              const isMyRequest = req.requester?._id === currentUser?._id;
              let volunteered = hasVolunteered(req._id);
              const isProcessing = volunteeringRequestId === req._id;

              return (
                <article
                  key={req._id || req.id}
                  className="card border border-border rounded-2xl shadow-sm p-5 flex flex-col justify-between bg-bg transition-colors"
                >
                  <div
                    onClick={() => navigate(`/requests/${req._id}`)}
                    className="flex-1 block cursor-pointer"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") navigate(`/requests/${req._id}`);
                    }}
                  >
                    <h3 className="text-lg font-semibold text-text">
                      {req.title}
                    </h3>

                    <div className="mt-3 flex flex-wrap gap-2 items-center">
                      {req.category && (
                        <span className="bg-gray-100 px-2 py-1 text-xs dark:text-gray-950 rounded-md">
                          {req.category}
                        </span>
                      )}

                      <span
                        className={`px-2 py-1 rounded-md text-xs font-medium border transition-colors ${
                          req.status === "open"
                            ? "bg-green-100 text-green-900 border-green-300"
                            : req.status === "in_progress"
                            ? "bg-yellow-100 text-yellow-900 border-yellow-300"
                            : req.status === "completed"
                            ? "bg-blue-100 text-blue-900 border-blue-300"
                            : "bg-bg text-muted border-border"
                        }`}
                      >
                        {formatStatusLabel(req.status)}
                      </span>

                      {req.urgent && (
                        <span className="bg-red-100 text-red-700 border border-red-600 px-2 py-1 rounded-md text-xs font-medium">
                          urgent
                        </span>
                      )}
                    </div>

                    {req.compensation !== undefined && (
                      <div className="text-sm mt-3">
                        <span className="font-medium text-text">
                          Compensation:{" "}
                        </span>
                        <span className="text-muted">
                          {typeof req.compensation === "number"
                            ? `₦${req.compensation}`
                            : req.compensation}
                        </span>
                      </div>
                    )}

                    <div className="text-sm text-muted mt-2 space-y-1">
                      <div className="text-sm text-muted mt-1">
                        Posted by{" "}
                        {req.requester?._id ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation(); // prevent navigating to /requests/:id
                              navigate(`/users/${req.requester._id}`);
                            }}
                            className="text-brand font-medium hover:underline hover:text-brand-dark transition bg-transparent border-none p-0"
                          >
                            {req.requester.name}
                          </button>
                        ) : (
                          "someone"
                        )}{" "}
                        • {postedAgo}
                      </div>
                      <div
                        className="text-sm text-muted mt-1 truncate"
                        title={req.location?.address || "Unknown location"}
                      >
                        📍 {req.location?.address?.trim() || "Unknown location"}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    {isMyRequest ? (
                      <div className="flex-1 px-3 py-2 rounded-md text-center font-medium bg-gray-200 text-gray-700 cursor-default">
                        Your Request
                      </div>
                    ) : (
                      <>
                        <button
                          onClick={() =>
                            volunteered
                              ? handleCancelVolunteer(req._id)
                              : handleVolunteer(req._id)
                          }
                          disabled={isProcessing}
                          className={`flex-1 px-3 py-2 rounded-md text-center font-medium transition ${
                            isProcessing
                              ? "opacity-70 cursor-wait bg-gray-400 text-white"
                              : volunteered
                              ? "bg-red-500 text-white hover:bg-red-600"
                              : "bg-brand text-white hover:bg-brand-dark"
                          }`}
                        >
                          {isProcessing
                            ? "Processing..."
                            : volunteered
                            ? "Cancel"
                            : "Volunteer"}
                        </button>

                        {/* <Link
                          to={`/chats/new?to=${req.requester?._id}`}
                          className="flex-1 px-3 py-2 rounded-md bg-brand text-white text-center hover:bg-brand-dark transition"
                        >
                          Message
                        </Link> */}
                        <MessageButton
                          receiverId={req.requester?._id}
                          btnText="Message"
                        />
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center mt-6 gap-4">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={!hasPrevPage || loading}
                className={`px-4 py-2 rounded-lg font-medium border transition-colors duration-150 ${
                  !hasPrevPage || loading
                    ? "opacity-50 cursor-not-allowed border-border text-muted bg-transparent"
                    : "border-border text-text bg-bg hover:bg-muted/20"
                }`}
              >
                Prev
              </button>

              <span className="text-sm text-muted">
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={!hasNextPage || loading}
                className={`px-4 py-2 rounded-lg font-medium border transition-colors duration-150 ${
                  !hasNextPage || loading
                    ? "opacity-50 cursor-not-allowed border-border text-muted bg-transparent"
                    : "border-border text-text bg-bg hover:bg-muted/20"
                }`}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
