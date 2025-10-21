import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  User,
  MapPin,
  PlusCircle,
  ClipboardList,
  CheckCircle2,
  HeartHandshake,
  Loader2,
  Pencil,
} from "lucide-react";
import { useAuthContext } from "../features/auth/hooks/useAuth";
import { useUser } from "../features/user/hooks/useUsers";

export default function UserDashboardPage() {
  const { user } = useAuthContext();
  const { getUserProfileById } = useUser();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const data = await getUserProfileById(user._id);
        if (data.success) setProfile(data.user);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (user?._id) fetchProfile();
  }, [user, getUserProfileById]);

  if (loading)
    return (
      <div className="flex items-center justify-center h-screen text-muted">
        <Loader2 className="animate-spin mr-2" /> Loading dashboard...
      </div>
    );

  if (!profile)
    return (
      <div className="flex items-center justify-center h-screen text-muted">
        Failed to load dashboard.
      </div>
    );

  const stats = {
    total: profile.requests?.length || 0,
    active:
      profile.requests?.filter(
        (r) => r.status === "open" || r.status === "in_progress"
      ).length || 0,
    completed:
      profile.requests?.filter((r) => r.status === "completed").length || 0,
    volunteered: profile.volunteeredFor?.length || 0,
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <h1 className="text-3xl font-bold text-text">Dashboard</h1>
        <div className="flex gap-3 mt-4 sm:mt-0">
          <Link
            to="/requests/new"
            className="flex items-center gap-2 bg-brand text-white px-4 py-2 rounded-lg shadow hover:bg-brand-dark transition"
          >
            <PlusCircle size={18} /> Create Request
          </Link>
          <Link
            to="/profile"
            className="flex items-center gap-2 border border-border text-text px-4 py-2 rounded-lg hover:bg-bg-alt transition"
          >
            <Pencil size={18} /> Edit Profile
          </Link>
        </div>
      </div>

      {/* Profile Card */}
      <div className="card bg-bg border border-border rounded-2xl shadow-sm p-6 flex flex-col sm:flex-row items-center gap-6 mb-10">
        {profile.avatar?.url ? (
          <img
            src={profile.avatar.url}
            alt={profile.name}
            className="w-28 h-28 rounded-full object-cover border border-border shadow"
          />
        ) : (
          <div className="w-28 h-28 flex items-center justify-center rounded-full bg-muted text-muted border border-border">
            <User size={48} />
          </div>
        )}

        <div className="text-center sm:text-left">
          <h2 className="text-2xl font-semibold text-text">{profile.name}</h2>
          <p className="text-muted text-sm mt-1">
            {profile.bio || "No bio yet."}
          </p>
          <div className="flex items-center justify-center sm:justify-start gap-2 mt-2 text-sm text-muted">
            <MapPin size={16} />{" "}
            {profile.location?.address || "No location provided"}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 mb-10">
        <StatCard
          icon={<ClipboardList size={22} className="text-blue-500" />}
          label="Total Requests"
          value={stats.total}
        />
        <StatCard
          icon={<HeartHandshake size={22} className="text-orange-500" />}
          label="Active"
          value={stats.active}
        />
        <StatCard
          icon={<CheckCircle2 size={22} className="text-green-500" />}
          label="Completed"
          value={stats.completed}
        />
        <StatCard
          icon={<User size={22} className="text-purple-500" />}
          label="Volunteering"
          value={stats.volunteered}
        />
      </div>

      {/* Recent Requests */}
      <section className="mb-12">
        <h2 className="text-xl font-semibold text-text mb-4">
          Your Recent Requests
        </h2>
        {profile.requests && profile.requests.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {profile.requests.slice(0, 3).map((req) => (
              <Link
                key={req._id}
                to={`/requests/${req._id}`}
                className="card bg-bg border border-border rounded-xl p-5 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all"
              >
                <h3 className="font-medium text-text truncate mb-1.5">
                  {req.title}
                </h3>
                <p className="text-sm text-muted line-clamp-3">
                  {req.description}
                </p>
                <div className="mt-3 text-xs text-muted flex justify-between">
                  <span>{req.status}</span>
                  <span>{req.category}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-muted">You haven’t created any requests yet.</p>
        )}
      </section>

      {/* Volunteering Section */}
      <section>
        <h2 className="text-xl font-semibold text-text mb-4">
          You’re Volunteering For
        </h2>
        {profile.volunteeredFor && profile.volunteeredFor.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {profile.volunteeredFor.slice(0, 3).map((v) => (
              <Link
                key={v.request?._id}
                to={`/requests/${v.request?._id}`}
                className=" card bg-bg border border-border rounded-xl p-5 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all"
              >
                <h3 className="font-medium text-text truncate mb-1.5">
                  {v.request?.title || "Untitled Request"}
                </h3>
                <p className="text-sm text-muted line-clamp-3">
                  {v.request?.description || "No description available"}
                </p>
                <div className="mt-3 text-xs text-muted flex justify-between">
                  <span>Status: {v.status}</span>
                  <span>{v.request?.category}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-muted">
            You haven’t volunteered for any requests yet.
          </p>
        )}
      </section>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="bg-bg border border-border rounded-xl shadow-sm p-5 flex flex-col items-center justify-center text-center hover:shadow-md hover:-translate-y-1 transition-all">
      <div className="mb-2">{icon}</div>
      <p className="text-2xl font-semibold text-text">{value}</p>
      <p className="text-sm text-muted mt-1">{label}</p>
    </div>
  );
}
