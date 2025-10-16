import { useEffect, useRef, useState } from "react";
import useChat from "../hooks/useChat";
import MessageBubble from "./MessageBubble";
import { PaperAirplaneIcon, ArrowLeftIcon } from "@heroicons/react/24/solid";

export default function ChatWindow({ chat, currentUser, onBack }) {
  const { messages, isLoading, sendMessage, markManyRead } = useChat(chat._id);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  // === Auto-scroll to bottom when new messages arrive ===
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // === Mark all unread messages as read on mount / new message ===
  useEffect(() => {
    if (!currentUser?._id || !messages.length) return;

    // Check if there are any unread messages for this user
    const unreadMessages = messages.filter(
      (m) => m.receiver?._id === currentUser._id && !m.read
    );

    if (unreadMessages.length > 0) {
      markManyRead(true, currentUser._id);
    }
  }, [messages, currentUser?._id, markManyRead]);

  // === Handle Send ===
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

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-gray-100 to-gray-200 rounded-r-xl shadow-lg md:rounded-none md:shadow-none transition-all">
      {/* Header */}
      <div className="border-b bg-white px-4 py-3 flex items-center gap-3 sticky top-0 z-20 shadow-sm">
        {/* Back button (mobile only) */}
        <button
          onClick={onBack}
          className="md:hidden p-2 rounded-full hover:bg-gray-100 transition"
        >
          <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
        </button>

        <img
          src={chat.avatar || "/default-avatar.png"}
          alt={chat.name}
          className="w-10 h-10 rounded-full object-cover border border-gray-300"
        />

        <div>
          <h2 className="font-semibold text-base">{chat.name || "Chat"}</h2>
          <p className="text-xs text-gray-500">
            {chat.isOnline ? "Online" : "Offline"}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto px-4 py-3 space-y-3 scroll-smooth"
        style={{ scrollBehavior: "smooth" }}
      >
        {isLoading ? (
          <div className="text-gray-500 text-center mt-6">
            Loading messages...
          </div>
        ) : messages.length === 0 ? (
          <p className="text-center text-gray-400 mt-10 italic">
            No messages yet
          </p>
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
        className="p-3 border-t bg-white flex items-center gap-2 sticky bottom-0 z-10 shadow-inner"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 border rounded-full px-4 py-2 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <button
          type="submit"
          disabled={!input.trim()}
          className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 disabled:opacity-50 transition"
        >
          <PaperAirplaneIcon className="w-5 h-5 rotate-45" />
        </button>
      </form>
    </div>
  );
}