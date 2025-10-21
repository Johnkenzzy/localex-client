import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import {
  Loader,
  MapPin,
  Clock,
  DollarSign,
  ArrowLeft,
  User,
  Tag,
  Users,
  AlertTriangle,
} from "lucide-react";

import useRequests from "../hooks/useRequests";
import useVolunteers from "../../volunteer/hooks/useVolunteer";
import { useAuthContext } from "../../auth/hooks/useAuth";
import { ALLOWED_STATUSES } from "../../volunteer/constants";
import { MessageButton } from "../components/MessageButton";

export default function RequestDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthContext();

  const { getRequest, fetchRequests, loading, error } = useRequests();
  const {
    volunteers,
    fetchVolunteers,
    createVolunteer,
    cancelVolunteer,
    updateVolunteerStatus,
    loading: volunteersLoading,
  } = useVolunteers();

  const [request, setRequest] = useState(null);
  const [similarRequests, setSimilarRequests] = useState([]);
  const [fetchError, setFetchError] = useState("");
  const [showVolunteers, setShowVolunteers] = useState(false);

  // Fetch request + similar ones
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getRequest(id);
        setRequest(data);

        const all = await fetchRequests({ limit: 4, category: data.category });
        const fetchedItems = Array.isArray(all)
          ? all
          : Array.isArray(all?.items)
          ? all.items
          : [];
        const filtered = fetchedItems.filter((r) => r._id !== id);
        setSimilarRequests(filtered);
      } catch (err) {
        setFetchError(err.message || "Failed to load request details.");
      }
    };
    fetchData();
  }, [id, getRequest, fetchRequests]);

  // Fetch volunteers as soon as request loads
  useEffect(() => {
    if (id) {
      fetchVolunteers({ request: id });
    }
  }, [id, fetchVolunteers]);

  // Fetch volunteers for this request when toggled open
  useEffect(() => {
    if (showVolunteers && id) {
      fetchVolunteers({ request: id });
    }
  }, [showVolunteers, id, fetchVolunteers]);

  const hasVolunteered = React.useMemo(() => {
    if (!volunteers || !user) return false;
    return volunteers.some((v) => v.user?._id === user._id);
  }, [volunteers, user]);

  // volunteer handlers
  const handleVolunteer = async (requestId) => {
    try {
      await createVolunteer({ requestId });
      const updatedVolunteers = await fetchVolunteers({ request: requestId });

      // Update volunteer count in request state
      setRequest((prev) =>
        prev ? { ...prev, volunteers: updatedVolunteers } : prev
      );
    } catch (err) {
      console.error("Volunteer failed:", err);
      alert(err.message || "Failed to volunteer for this request.");
    }
  };

  const handleCancelVolunteer = async (requestId) => {
    try {
      await cancelVolunteer(requestId);
      const updatedVolunteers = await fetchVolunteers({ request: requestId });

      // Update volunteer count in request state
      setRequest((prev) =>
        prev ? { ...prev, volunteers: updatedVolunteers } : prev
      );
    } catch (err) {
      console.error("Cancel volunteer failed:", err);
      alert(err.message || "Failed to cancel volunteer request.");
    }
  };

  const handleStatusChange = async (volunteerId, reqId, newStatus) => {
    try {
      await updateVolunteerStatus(volunteerId, reqId, newStatus);
      await fetchVolunteers({ request: id });
    } catch (err) {
      console.error("Status update failed:", err);
      alert(err.message || "Failed to update volunteer status.");
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-[70vh] bg-bg text-text">
        <Loader className="w-6 h-6 text-brand animate-spin" />
      </div>
    );

  if (fetchError || error)
    return (
      <div className="flex items-center justify-center h-[70vh] text-center bg-bg text-error-text">
        <p>{fetchError || error.message}</p>
      </div>
    );

  if (!request)
    return (
      <div className="flex items-center justify-center h-[70vh] bg-bg text-muted">
        Request not found.
      </div>
    );

  const isOwner = user?._id === request.requester?._id;

  const location =
    request.location?.address ||
    (request.location?.coordinates
      ? `${request.location.coordinates[1]}, ${request.location.coordinates[0]}`
      : "Unknown location");

  const urgencyColor =
    request.urgency === "high"
      ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
      : request.urgency === "medium"
      ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300"
      : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300";

  return (
    <div className="p-4 bg-bg min-h-screen">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <div className="mb-6">
          <Link
            to="/requests/explore"
            className="inline-flex items-center gap-2 text-sm text-muted hover:text-brand transition-colors"
          >
            <ArrowLeft size={18} />
            Back to Requests
          </Link>
        </div>

        {/* Main Request Card */}
        <div className="card bg-bg border border-border rounded-2xl shadow-md overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-brand/20 to-brand/5 p-6 sm:p-8 border-b border-border">
            <h1 className="text-2xl sm:text-3xl font-semibold mb-2 text-text">
              {request.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
              <div className="flex items-center gap-1.5">
                <Clock size={15} />
                {request.createdAt
                  ? formatDistanceToNow(new Date(request.createdAt), {
                      addSuffix: true,
                    })
                  : "Unknown time"}
              </div>

              <div className="flex items-center gap-1.5">
                <MapPin size={15} />
                <span>{location}</span>
              </div>

              {request.category && (
                <div className="flex items-center gap-1.5">
                  <Tag size={15} />
                  <span>{request.category}</span>
                </div>
              )}
            </div>
          </div>

          {/* Body */}
          <div className="p-6 sm:p-8">
            <p className="text-muted leading-relaxed mb-6">
              {request.description || "No detailed description provided."}
            </p>

            {/* Quick Info */}
            <div className="flex flex-wrap gap-4 text-sm mb-6">
              {request.urgency && (
                <span
                  className={`px-3 py-1.5 rounded-full font-medium ${urgencyColor}`}
                >
                  Urgency: {request.urgency}
                </span>
              )}

              {request.compensation && (
                <div className="flex items-center gap-2">
                  <DollarSign size={16} />
                  <span>
                    {typeof request.compensation === "number"
                      ? `₦${request.compensation.toLocaleString()}`
                      : request.compensation}
                  </span>
                </div>
              )}

              <div
                className="flex items-center gap-2 cursor-pointer hover:text-brand transition"
                onClick={() => setShowVolunteers((prev) => !prev)}
              >
                <Users size={16} />
                <span>{volunteers?.length || 0} Volunteers</span>
              </div>

              <div className="flex items-center gap-2">
                <AlertTriangle size={16} />
                <span
                  className={`capitalize font-medium ${
                    request.status === "open"
                      ? "text-green-600 dark:text-green-400"
                      : request.status === "in-progress"
                      ? "text-yellow-600 dark:text-yellow-400"
                      : request.status === "completed"
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-muted"
                  }`}
                >
                  {request.status || "unknown"}
                </span>
              </div>
            </div>

            <div className="border-t border-border my-6"></div>

            {/* Requester Info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-brand/10 flex items-center justify-center">
                  <User className="text-brand w-5 h-5" />
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => navigate(`/users/${request.requester?._id}`)}
                    className="text-sm font-medium text-brand hover:underline hover:text-brand-dark transition bg-transparent border-none p-0 cursor-pointer"
                    disabled={!request.requester?._id}
                  >
                    {request.requester?.name || "Anonymous"}
                  </button>
                  <p className="text-xs text-muted">Requester</p>
                </div>
              </div>
            </div>

            {/* Buttons */}
            {!isOwner && (
              <div className="mt-10 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => {
                    if (hasVolunteered) handleCancelVolunteer(request._id);
                    else handleVolunteer(request._id);
                  }}
                  className={`w-full sm:w-auto px-6 py-2.5 rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-brand/60 transition ${
                    hasVolunteered
                      ? "bg-red-500 text-white hover:bg-red-600"
                      : "bg-brand text-white hover:bg-brand-dark"
                  }`}
                >
                  {hasVolunteered
                    ? "Cancel Volunteer"
                    : "Volunteer for this request"}
                </button>

                {/* <button className="w-full sm:w-auto px-6 py-2.5 rounded-lg border border-border text-text hover:bg-bg-alt transition">
                  Message requester
                </button> */}
                <MessageButton
                  receiverId={request.requester._id}
                  btnText="Message Requester"
                />
              </div>
            )}
          </div>
        </div>

        {/* Volunteer List */}
        {showVolunteers && (
          <div className="mt-10">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 text-text flex items-center gap-2 flex-wrap">
              <Users size={18} className="text-brand" /> Volunteers
            </h2>

            {volunteersLoading ? (
              <div className="flex items-center justify-center py-8 text-muted">
                <Loader className="w-5 h-5 animate-spin text-brand" />
              </div>
            ) : volunteers.length === 0 ? (
              <p className="text-sm text-muted">
                No volunteers have joined this request yet.
              </p>
            ) : (
              <ul className="space-y-4">
                {volunteers.map((v) => (
                  <li
                    key={v._id}
                    className="card p-4 border border-border rounded-xl bg-bg-alt flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                  >
                    {/* Volunteer info */}
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-brand/10 flex items-center justify-center flex-shrink-0">
                        <User className="text-brand w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/users/${v.user?._id}`)
                          }
                          className="text-sm font-medium text-brand hover:underline hover:text-brand-dark transition bg-transparent border-none p-0 cursor-pointer"
                          disabled={!v.user?._id}
                        >
                          {v.user?.name || "Unnamed User"}
                        </button>
                        <p className="text-xs text-muted capitalize truncate">
                          Status: {v.status || "pending"}
                        </p>
                      </div>
                    </div>

                    {/* Action buttons */}
                    {isOwner && (
                      <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                        {ALLOWED_STATUSES.map((status) => (
                          <button
                            key={status}
                            onClick={() => handleStatusChange(v._id, status)}
                            className={`px-3 py-1 text-xs rounded-md border flex-1 sm:flex-none text-center ${
                              v.status === status
                                ? "bg-brand text-white border-brand"
                                : "text-text hover:bg-bg"
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {/* Similar Requests */}
        <div className="mt-12">
          <h2 className="text-lg sm:text-xl font-semibold mb-5 text-text flex items-center gap-2">
            <Tag size={18} className="text-brand" /> Similar Requests
          </h2>

          {similarRequests.length === 0 ? (
            <p className="text-sm text-muted">No similar requests found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {similarRequests.map((req) => {
                const urgencyBadge =
                  req.urgency === "high"
                    ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                    : req.urgency === "medium"
                    ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300"
                    : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300";

                return (
                  <div
                    key={req._id}
                    onClick={() => navigate(`/requests/${req._id}`)}
                    className="card cursor-pointer border border-border rounded-2xl p-5 bg-bg shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
                  >
                    <h3 className="font-semibold text-text truncate mb-1.5">
                      {req.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-2 text-xs mb-3">
                      {req.category && (
                        <span className="flex items-center gap-1 bg-brand/10 text-brand px-2 py-1 rounded-full">
                          <Tag size={12} /> {req.category}
                        </span>
                      )}
                      {req.urgency && (
                        <span
                          className={`flex items-center gap-1 px-2 py-1 rounded-full ${urgencyBadge}`}
                        >
                          <AlertTriangle size={12} /> {req.urgency}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted">
                      <span className="flex items-center gap-1">
                        <MapPin size={12} />
                        {req.location?.address?.split(",")[0] || "Unknown"}
                      </span>

                      <span>
                        {req.createdAt
                          ? formatDistanceToNow(new Date(req.createdAt), {
                              addSuffix: true,
                            })
                          : "Recently"}
                      </span>
                    </div>

                    {req.compensation && (
                      <div className="flex items-center gap-1 text-sm mt-3 font-medium text-brand">
                        <DollarSign size={14} />
                        {typeof req.compensation === "number"
                          ? `₦${req.compensation.toLocaleString()}`
                          : req.compensation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
