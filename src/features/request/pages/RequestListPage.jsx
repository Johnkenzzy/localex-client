import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useRequests from "../hooks/useRequests";
import { ALLOWED_CATEGORIES, ALLOWED_STATUSES } from "../constants";

export default function RequestListPage() {
  const {
    requests,
    loading,
    error,
    page,
    total,
    limit,
    setPage,
    fetchRequests,
    removeRequest,
  } = useRequests();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [urgent, setUrgent] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // initial load
  useEffect(() => {
    fetchRequests({ me: true });
  }, [fetchRequests]);

  const handleFilter = async () => {
    await fetchRequests({
      q: search || undefined,
      category: category || undefined,
      status: status || undefined,
      urgent: urgent === "true" ? true : urgent === "false" ? false : undefined,
      me: true,
      page: 1,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this request?"))
      return;
    try {
      setDeletingId(id);
      await removeRequest(id);
      await fetchRequests({ me: true });
    } finally {
      setDeletingId(null);
    }
  };

  const handlePageChange = async (newPage) => {
    await fetchRequests({
      q: search || undefined,
      category: category || undefined,
      status: status || undefined,
      urgent: urgent === "true" ? true : urgent === "false" ? false : undefined,
      me: true,
      page: newPage,
    });
    setPage(newPage);
  };

  return (
    <div className="p-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-text">My Requests</h1>
        <Link
          to="/requests/new"
          className="btn bg-brand hover:bg-brand-dark text-white px-4 py-2 rounded-lg font-medium"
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
            onKeyDown={(e) => e.key === "Enter" && handleFilter()}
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
                {s}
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

        <div className="flex justify-end mt-3">
          <button
            onClick={handleFilter}
            disabled={loading}
            className="btn btn-outline px-4 py-2"
          >
            {loading ? "Filtering..." : "Apply Filters"}
          </button>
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
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v8z"
            ></path>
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
            {requests.map((req) => (
              <div
                key={req._id}
                className="card border border-border rounded-2xl shadow-sm p-5 flex flex-col justify-between bg-bg"
              >
                <div>
                  <h2 className="text-lg font-semibold text-text mb-1">
                    {req.title}
                  </h2>
                  <p className="text-sm text-muted mb-3 line-clamp-3">
                    {req.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-3 text-xs text-muted">
                    {req.category && (
                      <span className="bg-gray-100 px-2 py-1 rounded-md">
                        {req.category}
                      </span>
                    )}
                    <span
                      className={`px-2 py-1 rounded-md ${
                        req.status === "open"
                          ? "bg-green-100 text-green-700"
                          : req.status === "in-progress"
                          ? "bg-yellow-100 text-yellow-700"
                          : req.status === "completed"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {req.status}
                    </span>
                    {req.urgent && (
                      <span className="bg-red-100 text-red-600 px-2 py-1 rounded-md">
                        Urgent
                      </span>
                    )}
                  </div>

                  {req.compensation && (
                    <div className="text-sm mb-2">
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
                </div>

                <div className="flex gap-2 mt-4">
                  <Link
                    to={`/requests/${req._id}`}
                    className="btn btn-outline flex-1 py-2"
                  >
                    View
                  </Link>
                  <Link
                    to={`/requests/${req._id}/edit`}
                    className="btn btn-outline flex-1 py-2"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(req._id)}
                    disabled={deletingId === req._id}
                    className="btn btn-outline text-error-text flex-1 py-2"
                  >
                    {deletingId === req._id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {total > limit && (
            <div className="flex justify-center items-center mt-8 gap-4">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1 || loading}
                className="btn btn-outline px-4 py-2"
              >
                Prev
              </button>
              <span className="text-sm text-muted">
                Page {page} of {Math.ceil(total / limit)}
              </span>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= Math.ceil(total / limit) || loading}
                className="btn btn-outline px-4 py-2"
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
