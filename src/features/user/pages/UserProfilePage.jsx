import { useEffect, useState } from "react";
import {
  Calendar,
  Mail,
  MapPin,
  Star,
  User,
  Edit3,
  Save,
  X,
  Loader2,
} from "lucide-react";
import axios from "axios";
import { useAuthContext } from "../../auth/hooks/useAuth";
import { timeAgo } from "../../../utils/utilities";
import { getAddressFromCoords } from "../../../utils/utilities";
import { useUser } from "../hooks/useUsers";

export default function UserProfilePage() {
  const { user, setUser } = useAuthContext();
  const { updateUserProfile, getAvatarUploadSignature, loading, setLoading, error } = useUser();
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [preview, setPreview] = useState(null);
  const [avatar, setAvatar] = useState();
  const [stats, setStats] = useState({
    requests: 0,
    volunteeredFor: 0,
    rating: 0,
  });

  const [coords, setCoords] = useState({ lat: "", lng: "" });
  const [autoLocation, setAutoLocation] = useState(false);
  const [locating, setLocating] = useState(false);
  const [localError, setLocalError] = useState(null);

  useEffect(() => {
    if (user) {
      setStats({
        requests: user.requests?.length || 0,
        volunteeredFor: user.volunteeredFor?.length || 0,
        rating: user.rating || 0,
      });
    }
  }, [user]);

  useEffect(() => {
    if (user) setProfile(user);
  }, [user]);

  const handleChange = (field, value) => {
    setProfile((prev) => {
      if (field === "location") {
        return {
          ...prev,
          location: {
            ...prev.location,
            ...value,
          },
        };
      }
      return { ...prev, [field]: value };
    });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));
    setAvatar(file);
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      let avatarData = profile.avatar || { url: "", public_id: "" };

      // If a new file is selected (and not an existing URL)
      if (avatar && avatar instanceof File) {
        // Get signed upload parameters
        const data = await getAvatarUploadSignature();

        // Upload directly to Cloudinary
        const formData = new FormData();
        formData.append("file", avatar);
        formData.append("api_key", data.apiKey);
        formData.append("timestamp", data.timestamp);
        formData.append("signature", data.signature);
        formData.append("folder", data.folder);

        const uploadRes = await axios.post(
          `https://api.cloudinary.com/v1_1/${data.cloudName}/image/upload`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );

        avatarData = {
          url: uploadRes.data.secure_url,
          public_id: uploadRes.data.public_id,
        };
      }

      // Ensure avatarData only sent if valid
      if (avatarData && (!avatarData.url || !avatarData.public_id)) {
        avatarData = undefined;
      }

      const payload = {
        name: profile.name?.trim(),
        bio: profile.bio?.trim() || undefined,
        location: profile.location?.address
          ? {
              type: "Point",
              coordinates: profile.location.coordinates || [0, 0],
              address: profile.location.address,
            }
          : undefined,
        avatar: avatarData,
      };

      console.log("Payload being sent:", payload);

      const updated = await updateUserProfile(payload);
      const updatedData = updated.user || updated;

      setProfile({ ...updatedData });
      if (setUser) setUser((prev) => ({ ...prev, ...updatedData }));
      setIsEditing(false);
    } catch {
      alert("Failed to save profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocalError("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    setLocalError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        setAutoLocation(true);
        setLocating(false);
        try {
          const addr = await getAddressFromCoords(latitude, longitude);
          handleChange("location", {
            address: addr,
            coordinates: [longitude, latitude],
          });
        } catch {
          handleChange("location", {
            address: "Unknown location",
            coordinates: [longitude, latitude],
          });
        }
      },
      (err) => {
        setLocalError(err.message || "Unable to get your location.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };


  if (!profile) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-6rem)] text-muted">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <h1 className="text-2xl font-bold text-text">My Profile</h1>
        {error && (
          <p className="text-red-500 text-sm mt-2 text-center">{error}</p>
        )}
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium bg-green-600 text-white hover:bg-green-700 transition disabled:opacity-70"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                {loading ? "Saving..." : "Save"}
              </button>
              <button
                onClick={() => {
                  setProfile(user);
                  setIsEditing(false);
                  setPreview(null);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium bg-gray-200 text-gray-700 hover:bg-gray-300 transition"
              >
                <X size={18} />
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium bg-brand text-white hover:bg-brand-dark transition"
            >
              <Edit3 size={18} />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Profile Card */}
      <div className="card border border-border rounded-2xl shadow-sm bg-bg p-6 flex flex-col md:flex-row gap-6">
        {/* Avatar */}
        <div className="flex-shrink-0 flex justify-center md:justify-start relative">
          {preview || profile.avatar.url ? (
            <img
              src={preview || profile.avatar.url}
              alt={profile.name}
              className="w-32 h-32 rounded-2xl object-cover border border-border shadow-sm"
            />
          ) : (
            <div className="w-32 h-32 flex items-center justify-center bg-muted rounded-2xl border border-border text-muted">
              <User size={48} />
            </div>
          )}

          {isEditing && (
            <label
              title="Change avatar"
              className="absolute bottom-1 right-1 bg-white border border-border rounded-full p-1.5 cursor-pointer shadow hover:bg-gray-100"
            >
              <Edit3 size={14} className="text-gray-700" />
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Details */}
        <div className="flex-1 space-y-3">
          {/* Name */}
          <div>
            {isEditing ? (
              <input
                type="text"
                value={profile.name || ""}
                onChange={(e) => handleChange("name", e.target.value)}
                className="w-full text-xl font-semibold border-b border-border focus:border-brand outline-none bg-transparent"
              />
            ) : (
              <h2 className="text-xl font-semibold text-text">
                {profile.name}
              </h2>
            )}
            <p className="text-muted text-sm">{profile.role || "Member"}</p>
          </div>

          {/* Email */}
          <div className="flex items-center gap-2 text-sm text-text">
            <Mail size={16} className="text-muted" />
            <span>{profile.email}</span>
          </div>

          {/* Location */}
          <div className="flex items-center gap-2 text-sm text-text">
            <MapPin size={16} className="text-muted" />

            {isEditing ? (
              <div className="flex-1 flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <input
                    type="text"
                    value={profile.location?.address || ""}
                    onChange={(e) =>
                      handleChange("location", { address: e.target.value })
                    }
                    className="flex-1 border-b border-border focus:border-brand outline-none bg-transparent"
                    placeholder="Enter location"
                  />
                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    disabled={locating}
                    className="text-brand text-xs hover:underline flex items-center gap-1 ml-2"
                  >
                    {locating ? (
                      <>
                        <Loader2 size={12} className="animate-spin" />{" "}
                        Locating...
                      </>
                    ) : (
                      "Use my location"
                    )}
                  </button>
                </div>

                {autoLocation && coords.lat && coords.lng && (
                  <p className="text-xs text-muted">
                    Coordinates: {coords.lat.toFixed(4)},{" "}
                    {coords.lng.toFixed(4)}
                  </p>
                )}

                {localError && (
                  <p className="text-xs text-red-500">{localError}</p>
                )}
              </div>
            ) : (
              <span>{profile.location?.address || "Unknown location"}</span>
            )}
          </div>

          {/* Joined */}
          {profile.createdAt && (
            <div className="flex items-center gap-2 text-sm text-text">
              <Calendar size={16} className="text-muted" />
              <span>
                Joined {new Date(profile.createdAt).toLocaleDateString()}
              </span>
            </div>
          )}

          {/* Rating */}
          <div className="flex items-center gap-1 mt-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                size={16}
                className={
                  i <= Math.round(stats.rating)
                    ? "text-yellow-500 fill-yellow-500"
                    : "text-border"
                }
              />
            ))}
            <span className="text-xs text-muted ml-1">
              ({stats.rating.toFixed(1)})
            </span>
          </div>

          {/* Bio */}
          <div className="mt-3">
            <p className="font-medium text-sm text-text">Bio</p>
            {isEditing ? (
              <textarea
                value={profile.bio || ""}
                onChange={(e) => handleChange("bio", e.target.value)}
                rows={3}
                placeholder="Write a short bio..."
                className="w-full border border-border rounded-lg p-2 mt-1 text-sm bg-transparent focus:border-brand outline-none"
              />
            ) : (
              <p className="text-sm text-muted mt-1">
                {profile.bio || "No bio yet"}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
        <StatCard label="Requests Made" value={profile.requests?.length || 0} />
        <StatCard
          label="Volunteered For"
          value={profile.volunteeredFor?.length || 0}
        />
        <StatCard
          label="Average Rating"
          value={(profile.rating || 0).toFixed(1)}
        />
      </div>

      {/* Last Login */}
      {profile.lastLoginAt && (
        <div className="mt-6 text-center text-sm text-muted">
          Last Login {timeAgo(profile.lastLoginAt)}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="card bg-bg border border-border rounded-xl p-5 text-center shadow-sm">
      <p className="text-2xl font-bold text-text">{value}</p>
      <p className="text-muted text-sm mt-1">{label}</p>
    </div>
  );
}
