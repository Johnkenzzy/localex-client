import { useState } from "react";
import { updateProfile, getUploadSignature, getUserById } from "../api";
// import { useAuthContext } from "../../auth/hooks/useAuth";

export function useUser() {
  // const { user, setUser } = useAuthContext(); // assumes your auth context exposes these
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // --- Update profile handler ---
  const updateUserProfile = async (payload) => {
    setLoading(true);
    setError(null);
    try {
      const updated = await updateProfile(payload);

      // Sync with context (update global user)
      // setUser((prev) => ({
      //   ...prev,
      //   ...updated,
      // }));

      setLoading(false);
      return updated;
    } catch (err) {
      console.error("Profile update failed:", err);
      setError(err.response?.data?.message || err.message);
      setLoading(false);
      throw err;
    }

  };

  const getAvatarUploadSignature = async () => {
    const data = await getUploadSignature();
    return data;
  };

  const getUserProfileById = async (id) => {
    const data = await getUserById(id);
    return data;
  }

  return {
    // user,
    // setUser,
    updateUserProfile,
    getAvatarUploadSignature,
    getUserProfileById,
    setLoading,
    loading,
    error,
  };
}
