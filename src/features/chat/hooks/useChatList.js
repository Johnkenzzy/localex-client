import { useState, useEffect, useCallback, useRef } from "react";
import { fetchChats } from "../api";

/**
 * useChatList — custom chat list hook without TanStack React Query
 */
export default function useChatList() {
  const [chats, setChats] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const cacheRef = useRef(null); // local cache to avoid unnecessary re-fetch

  /**
   * Fetch chats from the API
   */
  const loadChats = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      let result;

      // Only fetch if cache is stale or empty
      if (
        !cacheRef.current ||
        Date.now() - cacheRef.current.timestamp > 5 * 1000 // 5s stale time
      ) {
        result = await fetchChats();
        setChats(result);
        cacheRef.current = { data: result, timestamp: Date.now() };
      } else {
        result = cacheRef.current.data;
        setChats(result);
      }

      return { data: result };
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Update a chat's data locally
   */
  const updateChatLocal = useCallback((chatId, patch) => {
    setChats((prev) =>
      prev.map((item) =>
        item.chat._id === chatId ? { ...item, ...patch } : item
      )
    );

    // Sync with cache if exists
    if (cacheRef.current) {
      cacheRef.current.data = cacheRef.current.data.map((item) =>
        item.chat._id === chatId ? { ...item, ...patch } : item
      );
    }
  }, []);

  /**
   * Remove a chat locally (e.g., if deleted)
   */
  const removeChatLocal = useCallback((chatId) => {
    setChats((prev) => prev.filter((item) => item.chat._id !== chatId));

    if (cacheRef.current) {
      cacheRef.current.data = cacheRef.current.data.filter(
        (item) => item.chat._id !== chatId
      );
    }
  }, []);

  /**
   * Initial fetch on mount
   */
  useEffect(() => {
    loadChats();
  }, [loadChats]);

  return {
    chats,
    isLoading,
    error,
    refetch: loadChats,
    updateChatLocal,
    removeChatLocal,
  };
}
