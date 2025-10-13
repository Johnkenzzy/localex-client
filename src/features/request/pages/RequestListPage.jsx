import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import useRequests from "../hooks/useRequests";
import { ALLOWED_CATEGORIES, ALLOWED_STATUSES } from "../constants";
import { timeAgo } from "../../../utils/utilities";

export default function RequestListPage() {
  const {
    requests,
    loading,
    error,
    pagination,
    setPage,
    fetchRequests,
    removeRequest,
  } = useRequests({ pageSize: 12 });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [urgent, setUrgent] = useState("");
  const [deletingId, setDeletingId] = useState(null);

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

  const runFilters = useCallback(
    async ({ page = 1 } = {}) => {
      try {
        await fetchRequests({
          q: search.trim() || undefined,
          category: category || undefined,
          status: status || undefined,
          urgent: safeUrgent(urgent),
          me: true,
          page,
        });
        setPage(page);
      } catch (err) {
        console.error("Failed to fetch requests:", err);
      }
    },
    [search, category, status, urgent, fetchRequests, setPage]
  );

  useEffect(() => {
    runFilters({ page: 1 });
  }, [runFilters]);

  // Debounced search
  useEffect(() => {
    const timeout = setTimeout(() => {
      runFilters({ page: 1 });
    }, 400);
    return () => clearTimeout(timeout);
  }, [search, runFilters]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this request?"))
      return;
    try {
      setDeletingId(id);
      await removeRequest(id);
      await runFilters({ page: currentPage });
    } finally {
      setDeletingId(null);
    }
  };

  const handlePageChange = async (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;
    await runFilters({ page: newPage });
  };

  return (
    <div className="p-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-text">My Requests</h1>
        <Link
          to="/requests/new"
          className="inline-block px-4 py-2 rounded-lg font-medium bg-brand text-white hover:bg-brand-dark transition"
        >
          + New Request
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-4 rounded-xl shadow-sm mb-6 bg-bg border border-border">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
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
        </div>
      </div>

      {/* Loading / Error / Empty */}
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
        <div className="text-center text-muted py-12">
          No requests found. Try creating a new one.
        </div>
      ) : (
        <>
          {/* Requests Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {requests.map((req) => {
              const postedAgo = timeAgo(req.createdAt || req.created_at);
              return (
                <article
                  key={req._id}
                  className="card border border-border rounded-2xl shadow-sm p-5 flex flex-col justify-between bg-bg transition-colors"
                >
                  <Link to={`/requests/${req._id}`} className="flex-1 block">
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
                      <div>
                        Posted by {req.requester?.name ?? "someone"} •{" "}
                        {postedAgo}
                      </div>
                      <div
                        className="text-sm text-muted mt-1 truncate"
                        title={req.location?.address || "Unknown location"}
                      >
                        📍 {req.location?.address?.trim() || "Unknown location"}
                      </div>
                    </div>
                  </Link>

                  {/* Actions */}
                  <div className="mt-4 flex gap-2">
                    <Link
                      to={`/requests/${req._id}`}
                      className="flex-1 px-3 py-2 rounded-md border border-border text-text text-center hover:bg-muted/10 transition"
                    >
                      View
                    </Link>
                    <Link
                      to={`/requests/${req._id}/edit`}
                      className="flex-1 px-3 py-2 rounded-md border border-border text-text text-center hover:bg-muted/10 transition"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(req._id)}
                      disabled={deletingId === req._id}
                      className="flex-1 px-3 py-2 rounded-md border border-border text-error-text hover:bg-error-bg/10 transition"
                    >
                      {deletingId === req._id ? "Deleting..." : "Delete"}
                    </button>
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
