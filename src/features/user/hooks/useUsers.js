import { useState } from "react";
import { updateProfile } from "../api"; // adjust path if needed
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

  return {
    // user,
    // setUser,
    updateUserProfile,
    loading,
    error,
  };
}
