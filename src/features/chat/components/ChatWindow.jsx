import { useEffect, useRef, useState } from "react";
import useChat from "../hooks/useChat";
import MessageBubble from "./MessageBubble";
import { PaperAirplaneIcon, ArrowLeftIcon } from "@heroicons/react/24/solid";

export default function ChatWindow({ chat, currentUser, onBack }) {
  const { messages, isLoading, sendMessage, markManyRead, loadMore, hasMore } =
    useChat(chat._id);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Mark unread as read
  useEffect(() => {
    if (!currentUser?._id || !messages.length) return;
    const unreadMessages = messages.filter(
      (m) => m.receiver?._id === currentUser._id && !m.read
    );
    if (unreadMessages.length > 0) markManyRead(true, currentUser._id);
  }, [messages, currentUser?._id, markManyRead]);

  // Handle send
  const handleSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;

    const receiverId = chat.participants?.find(
      (p) => p._id !== currentUser._id
    )?._id;

    await sendMessage({
      chatId: chat._id,
      receiverId,
      content: text,
    });
    setInput("");
  };

  // Handle scroll to top to load more messages
  const handleScroll = async () => {
    const container = messagesContainerRef.current;
    if (!container) return;

    if (container.scrollTop === 0 && hasMore) {
      const previousHeight = container.scrollHeight;
      await loadMore();
      // Maintain scroll position after prepending older messages
      container.scrollTop = container.scrollHeight - previousHeight;
    }
  };

  return (
    <div className="card flex flex-col h-full bg-bg rounded-r-xl shadow-lg md:rounded-none md:shadow-none transition-colors duration-200">
      {/* Header */}
      <div className="border-b border-border bg-card px-4 py-3 flex items-center gap-3 sticky top-0 z-20 shadow-sm transition-colors duration-200">
        {/* Back (mobile only) */}
        <button
          onClick={onBack}
          className="md:hidden p-2 rounded-full hover:bg-muted/10 transition"
        >
          <ArrowLeftIcon className="w-5 h-5 text-muted" />
        </button>

        {/* Partner Avatar */}
        {(() => {
          const partner = chat.participants?.find(
            (p) => p._id !== currentUser?._id
          );

          return (
            <div className="relative w-10 h-10 flex-shrink-0">
              {partner?.avatar?.url ? (
                <img
                  src={partner.avatar.url}
                  alt={partner.name || "User"}
                  className="w-10 h-10 rounded-full object-cover border border-border shadow-sm"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand to-brand-dark text-white flex items-center justify-center text-sm font-semibold shadow-sm">
                  {partner?.name?.charAt(0)?.toUpperCase() || "?"}
                </div>
              )}
              {partner?.isOnline && (
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
              )}
            </div>
          );
        })()}

        {/* Partner Info */}
        <div>
          <h2 className="font-semibold text-base text-text">
            {chat.participants?.find((p) => p._id !== currentUser?._id)?.name ||
              "Chat"}
          </h2>
          <p className="text-xs text-muted">
            {chat.participants?.find((p) => p._id !== currentUser?._id)
              ?.isOnline
              ? "Online"
              : "Offline"}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 py-3 space-y-3 scroll-smooth transition-colors duration-200"
        style={{ scrollBehavior: "smooth" }}
      >
        {isLoading ? (
          <div className="text-muted text-center mt-6">Loading messages...</div>
        ) : messages.length === 0 ? (
          <p className="text-center text-muted mt-10 italic">No messages yet</p>
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg._id}
              message={msg}
              isMine={msg.sender._id === currentUser._id}
            />
          ))
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSend}
        className="p-3 border-t border-border bg-card flex items-center gap-2 sticky bottom-0 z-10 shadow-inner transition-colors duration-200"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 border border-border rounded-full px-4 py-2 text-sm bg-bg text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand"
        />

        <button
          type="submit"
          disabled={!input.trim()}
          className="bg-brand text-white p-2 rounded-full hover:bg-brand-dark disabled:opacity-50 transition"
        >
          <PaperAirplaneIcon className="w-5 h-5 rotate-45" />
        </button>
      </form>
    </div>
  );
}
