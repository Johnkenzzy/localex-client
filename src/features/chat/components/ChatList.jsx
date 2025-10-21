import { useMemo, useState, useEffect, useRef } from "react";
import {
  MagnifyingGlassIcon,
  // ArrowPathIcon,
} from "@heroicons/react/24/outline";
import { Check, CheckCheck, Clock } from "lucide-react";
import useChatList from "../hooks/useChatList";
import { bulkMarkMessagesDelivered } from "../api";

// Utility to format times nicely
const formatTime = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  const now = new Date();
  const diff = now - date;
  const oneDay = 24 * 60 * 60 * 1000;

  if (diff < oneDay) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } else if (diff < 2 * oneDay) {
    return "Yesterday";
  } else {
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  }
};

export default function ChatList({
  onSelectChat,
  activeChatId,
  currentUserId,
}) {
  const { chats, isLoading, error, refetch } = useChatList();
  const [search, setSearch] = useState("");
  const [localChats, setLocalChats] = useState([]);
  const firstLoadDone = useRef(false);

  // Update local state when main data changes
  useEffect(() => {
    if (chats?.length) {
      setLocalChats(chats);
      firstLoadDone.current = true;
    }
  }, [chats]);

  // Silent polling
  useEffect(() => {
    let intervalId = null;

    const poll = async () => {
      try {
        const result = await refetch({ silent: true });
        if (result?.data) {
          const updatedChats = result.data;

          // Mark as delivered for chats with unread messages
          updatedChats.forEach(({ chat, unreadCount }) => {
            if (unreadCount > 0) {
              bulkMarkMessagesDelivered(chat._id).catch(console.error);
            }
          });

          setLocalChats(updatedChats);
        }
      } catch (e) {
        console.warn("Polling failed:", e);
      }
    };

    const startPolling = () => {
      if (!intervalId) {
        poll();
        intervalId = setInterval(poll, 5000);
      }
    };

    const stopPolling = () => {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    // Start when mounted
    startPolling();

    // Handle tab/browser visibility
    const handleVisibility = () => {
      if (document.hidden) stopPolling();
      else startPolling();
    };

    window.addEventListener("blur", stopPolling);
    window.addEventListener("focus", startPolling);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      stopPolling();
      window.removeEventListener("blur", stopPolling);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [refetch]);

  // Filter & sort
  const sorted = useMemo(() => {
    const filtered = (localChats || []).filter(({ chat }) => {
      const partner = chat.participants.find((p) => p._id !== currentUserId);
      return partner?.name?.toLowerCase().includes(search.toLowerCase());
    });

    return filtered.sort(
      (a, b) =>
        new Date(b.chat.updatedAt || 0) - new Date(a.chat.updatedAt || 0)
    );
  }, [localChats, search, currentUserId]);

  const getStatusIcon = (msg, isMine) => {
    if (!isMine) return null;

    if (msg?.sending)
      return <Clock className="w-3 h-3 text-muted ml-1 inline" />;
    if (msg?.read)
      return <CheckCheck className="w-3 h-3 text-blue-400 ml-1 inline" />;
    if (msg?.delivered)
      return <CheckCheck className="w-3 h-3 text-muted ml-1 inline" />;
    return <Check className="w-3 h-3 text-muted ml-1 inline" />;
  };

  if (!firstLoadDone.current && isLoading)
    return <div className="p-4 text-muted animate-pulse">Loading chats...</div>;

  if (error)
    return <div className="p-4 text-red-500">Failed to load chats 😢</div>;

  return (
    <div className="card flex flex-col h-full bg-bg shadow-sm border-r border-border transition-colors duration-300">
      {/* Header */}
      <div className="p-4 border-b border-border bg-bg-secondary sticky top-0 z-10">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold text-lg text-text">Messages</h2>
        </div>

        {/* Search bar */}
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-2.5 w-4 h-4 text-muted" />
          <input
            type="text"
            placeholder="Search chats..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand bg-bg text-text placeholder-muted"
          />
        </div>
      </div>

      {/* Chat list */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
        {sorted.length === 0 && (
          <div className="p-6 text-muted text-center text-sm">
            No chats found
          </div>
        )}

        {sorted.map(({ chat, lastMessage, unreadCount }) => {
          const partner = chat.participants.find(
            (p) => p._id !== currentUserId
          );
          const isActive = activeChatId === chat._id;
          const isMine = lastMessage?.sender?._id === currentUserId;
          const lastMessageTime = formatTime(lastMessage?.createdAt);
          const lastMessageContent =
            lastMessage?.type === "text"
              ? lastMessage?.content
              : lastMessage?.attachments?.length
              ? `📎 ${lastMessage.attachments.length} attachment${
                  lastMessage.attachments.length > 1 ? "s" : ""
                }`
              : "Unsupported message";

          return (
            <div
              key={chat._id}
              onClick={() => onSelectChat({ ...chat, name: partner?.name })}
              className={`flex items-center gap-3 px-4 py-3 border-b border-border cursor-pointer transition-all duration-150 ${
                isActive
                  ? "bg-brand/10 hover:bg-brand/20"
                  : "hover:bg-bg-hover active:bg-bg-active"
              }`}
            >
              {/* Avatar */}
              <div className="relative w-11 h-11 flex-shrink-0">
                {partner?.avatar?.url ? (
                  <img
                    src={partner.avatar.url}
                    alt={partner.name || "User"}
                    className="w-11 h-11 rounded-full object-cover shadow-sm"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br bg-brand hover:bg-brand-dark text-white flex items-center justify-center text-base font-semibold shadow-sm">
                    {partner?.name?.charAt(0)?.toUpperCase() || "?"}
                  </div>
                )}
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
              </div>

              {/* Chat info */}
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-0.5">
                  <h3
                    className={`font-medium truncate ${
                      isActive ? "text-brand" : "text-text"
                    }`}
                  >
                    {partner?.name || "Unknown User"}
                  </h3>
                  <div className="flex items-center gap-1 text-xs text-muted ml-2 whitespace-nowrap">
                    <span>{lastMessageTime}</span>
                    {getStatusIcon(lastMessage, isMine)}
                  </div>
                </div>
                <p
                  className={`text-sm truncate ${
                    unreadCount > 0 ? "font-medium text-text" : "text-muted"
                  }`}
                >
                  {lastMessage?.sender?._id === currentUserId ? "You: " : ""}
                  {lastMessageContent}
                </p>
              </div>

              {unreadCount > 0 && (
                <span className="bg-brand text-white text-xs font-semibold rounded-full px-2 py-0.5 ml-1 shadow-sm">
                  {unreadCount}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
