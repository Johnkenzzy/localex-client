import { useState, useEffect, useCallback, useRef } from "react";
import {
  fetchChats,
  fetchChatById,
  fetchMessages,
  sendMessage,
  bulkMarkMessagesRead,
  bulkMarkMessagesDelivered,
  markMessageRead,
  deleteMessage,
} from "../api";

/**
 * Comprehensive chat management hook without TanStack Query.
 * Handles fetching, sending, marking, deleting, and refreshing chat data.
 */
export default function useChat(
  chatId,
  {
    autoRefetch = true,
    refetchInterval = 30000,
    pageSize = 50,
    initialPage = 1,
  } = {}
) {
  // === STATE ===
  const [chats, setChats] = useState([]); // all user's chats
  const [chat, setChat] = useState(null); // active chat
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(initialPage);
  const [hasMore, setHasMore] = useState(true);

  const intervalRef = useRef(null);

  // === FETCH ALL CHATS ===
  const loadChats = useCallback(async () => {
    try {
      const list = await fetchChats();
      setChats(list);
      return list;
    } catch (err) {
      console.error("Error fetching chats:", err);
      setError(err);
      return [];
    }
  }, []);

  // === FETCH A SINGLE CHAT ===
  const loadChat = useCallback(async () => {
    if (!chatId) return;
    try {
      const data = await fetchChatById(chatId);
      setChat(data.chat || data);
    } catch (err) {
      console.error("Error loading chat:", err);
      setError(err);
    }
  }, [chatId]);

  // === FETCH MESSAGES (PAGINATED) ===
  const loadMessages = useCallback(
    async (reset = true, currentPage = page) => {
      if (!chatId) return;
      try {
        const data = await fetchMessages(chatId, {
          page: currentPage,
          limit: pageSize,
        });
        const payload = data.data || data;
        const newMessages = payload.messages || [];

        // Auto-mark as delivered (for receiver)
        if (payload.unreadCount > 0) {
          bulkMarkMessagesDelivered(chatId);
        }

        setMessages((prev) =>
          reset ? newMessages : [...newMessages, ...prev]
        );
        setUnreadCount(payload.unreadCount || 0);
        setHasMore(
          payload.page < payload.totalPages || newMessages.length === pageSize
        );
      } catch (err) {
        console.error("Error loading messages:", err);
        setError(err);
      }
    },
    [chatId, pageSize, page]
  );

  // === INITIAL LOAD ===
  useEffect(() => {
    if (!chatId) return;
    setLoading(true);
    Promise.all([loadChats(), loadChat(), loadMessages(true, 1)])
      .catch(setError)
      .finally(() => setLoading(false));
  }, [chatId, loadChat, loadMessages, loadChats]);

  // === AUTO REFRESH ===
  useEffect(() => {
    if (!autoRefetch || !chatId) return;
    intervalRef.current = setInterval(
      () => loadMessages(true, 1),
      refetchInterval
    );
    return () => clearInterval(intervalRef.current);
  }, [autoRefetch, refetchInterval, chatId, loadMessages]);

  // === SEND MESSAGE ===
  const handleSendMessage = useCallback(async (payload) => {
    setSending(true);
    try {
      const msg = await sendMessage(payload);
      setMessages((prev) => [...prev, msg]);
      setChat((prev) => ({ ...prev, lastMessage: msg }));

      // Update local chat list lastMessage/unreadCount
      setChats((old) =>
        old.map((c) =>
          c.chat?._id === msg.chat
            ? { ...c, lastMessage: msg, unreadCount: c.unreadCount || 0 }
            : c
        )
      );

      return msg;
    } catch (err) {
      console.error("Error sending message:", err);
      setError(err);
      throw err;
    } finally {
      setSending(false);
    }
  }, []);

  // === MARK SINGLE MESSAGE AS READ ===
  const handleMarkMessageRead = useCallback(async (messageId) => {
    try {
      await markMessageRead(messageId);
      setMessages((old) =>
        old.map((m) => (m._id === messageId ? { ...m, read: true } : m))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Error marking message read:", err);
      setError(err);
    }
  }, []);

  // === MARK MANY READ ===
  const handleMarkManyRead = useCallback(
    async (read = true, userId = null) => {
      try {
        await bulkMarkMessagesRead(chatId, read);
        setMessages((old) =>
          old.map((m) =>
            !userId || m.receiver === userId ? { ...m, read } : m
          )
        );
        setUnreadCount(0);
        // Update chat list
        setChats((old) =>
          old.map((c) =>
            c.chat?._id === chatId ? { ...c, unreadCount: 0 } : c
          )
        );
      } catch (err) {
        console.error("Error marking messages as read:", err);
        setError(err);
      }
    },
    [chatId]
  );

  // === MARK MANY DELIVERED ===
  const handleMarkManyDelivered = useCallback(async () => {
    try {
      await bulkMarkMessagesDelivered(chatId);
      setMessages((old) =>
        old.map((m) => (m.delivered ? m : { ...m, delivered: true }))
      );
    } catch (err) {
      console.error("Error marking messages as delivered:", err);
      setError(err);
    }
  }, [chatId]);

  // === DELETE MESSAGE ===
  const handleDeleteMessage = useCallback(async (messageId) => {
    try {
      await deleteMessage(messageId);
      setMessages((old) => old.filter((m) => m._id !== messageId));
    } catch (err) {
      console.error("Error deleting message:", err);
      setError(err);
    }
  }, []);

  // === LOAD MORE MESSAGES (pagination) ===
  const loadMore = useCallback(async () => {
    if (!hasMore) return;
    const nextPage = page + 1;
    setPage(nextPage);
    await loadMessages(false, nextPage);
  }, [hasMore, page, loadMessages]);

  // === REFRESH EVERYTHING ===
  const refetch = useCallback(async () => {
    setLoading(true);
    await Promise.all([loadChats(), loadChat(), loadMessages(true, 1)]);
    setLoading(false);
  }, [loadChats, loadChat, loadMessages]);

  return {
    chats,
    chat,
    messages,
    unreadCount,
    hasMore,
    isLoading: loading,
    isSending: sending,
    error,

    // methods
    sendMessage: handleSendMessage,
    markMessageRead: handleMarkMessageRead,
    markManyRead: handleMarkManyRead,
    markManyDelivered: handleMarkManyDelivered,
    deleteMessage: handleDeleteMessage,
    refetch,
    loadMore,

    // meta
    _internal: { loadChats, loadChat, loadMessages },
  };
}
