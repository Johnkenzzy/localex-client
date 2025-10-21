import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  MapPin,
  Star,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  User,
} from "lucide-react";
import { useUser } from "../hooks/useUsers";

export default function ViewUserProfilePage() {
  const { id } = useParams();
  const { getUserProfileById } = useUser();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchUser() {
      try {
        const data = await getUserProfileById(id);
        if (data.success) setUser(data.user);
        else throw new Error(data.message);
      } catch (err) {
        setError(err.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, [id, getUserProfileById]);

  if (loading)
    return (
      <div className="flex items-center justify-center h-screen text-muted">
        <Loader2 className="animate-spin mr-2" /> Loading profile...
      </div>
    );

  if (error)
    return (
      <div className="flex items-center justify-center h-screen text-red-500">
        {error}
      </div>
    );

  if (!user)
    return (
      <div className="flex items-center justify-center h-screen text-muted">
        No user found.
      </div>
    );

  const groupedRequests = user.requests.reduce((acc, req) => {
    acc[req.status] = acc[req.status] ? [...acc[req.status], req] : [req];
    return acc;
  }, {});

  return (
    <div className="max-w-5xl mx-auto p-6 transition-colors duration-300">
      {/* Profile Header */}
      <div className="card flex flex-col md:flex-row items-center md:items-start bg-bg border border-border rounded-2xl shadow-sm p-6">
        <div className="flex-shrink-0 relative">
          {user.avatar?.url ? (
            <img
              src={user.avatar.url}
              alt={user.name}
              className="w-36 h-36 rounded-full object-cover border border-border shadow-sm"
            />
          ) : (
            <div className="w-36 h-36 flex items-center justify-center rounded-full bg-muted text-muted border border-border">
              <User size={56} />
            </div>
          )}
        </div>

        <div className="md:ml-6 text-center md:text-left mt-4 md:mt-0 space-y-2">
          <h1 className="text-2xl font-semibold text-text">{user.name}</h1>
          <p className="text-muted text-sm">{user.bio || "No bio provided."}</p>

          <div className="flex justify-center md:justify-start items-center gap-2 text-sm text-muted">
            <MapPin size={16} />
            <span>{user.location?.address || "Location not available"}</span>
          </div>

          <div className="flex justify-center md:justify-start items-center gap-1 mt-2">
            <Star className="text-yellow-400 fill-yellow-400" size={18} />
            <span className="text-sm text-muted">
              {user.rating?.toFixed(1) || "0.0"} / 5.0
            </span>
          </div>
        </div>
      </div>

      {/* Requests Section */}
      <div className="mt-10 space-y-10">
        {Object.entries(groupedRequests).map(([status, requests]) => (
          <div key={status}>
            <h2 className="text-xl font-semibold capitalize flex items-center gap-2 text-text mb-4">
              {status === "open" && (
                <AlertTriangle className="text-orange-500" size={20} />
              )}
              {status === "in_progress" && (
                <Clock className="text-blue-500" size={20} />
              )}
              {status === "completed" && (
                <CheckCircle2 className="text-green-500" size={20} />
              )}
              {status.replace("_", " ")}
            </h2>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {requests.map((req) => (
                <div
                  key={req._id}
                  className="card bg-bg border border-border rounded-xl shadow-sm hover:shadow-md transition p-5"
                >
                  <Link key={req._id} to={`/requests/${req._id}`}>
                    <h3 className="font-semibold text-text text-lg mb-2">
                      {req.title}
                    </h3>
                    <p className="text-muted text-sm line-clamp-3 mb-3">
                      {req.description}
                    </p>
                    <div className="text-xs text-muted space-y-1">
                      <p>
                        📍 {req.location?.address || "No address specified"}
                      </p>
                      <p>
                        💰{" "}
                        {req.compensation === "volunteer-only"
                          ? "Volunteer only"
                          : req.compensation === "negotiable"
                          ? "Negotiable"
                          : `₦${req.compensation?.toLocaleString?.() || 0}`}
                      </p>
                      <p>⚡ Urgent: {req.urgent ? "Yes" : "No"}</p>
                      <p>👥 Volunteers: {req.volunteers?.length || 0}</p>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {user.requests.length === 0 && (
        <div className="text-center text-muted mt-20">
          This user has not made any requests yet.
        </div>
      )}
    </div>
  );
}
