import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import ChatList from "../components/ChatList";
import ChatWindow from "../components/ChatWindow";
import { useAuthContext } from "../../auth/hooks/useAuth";
import { fetchChatById } from "../api";

export default function ChatPage() {
  const [activeChat, setActiveChat] = useState(null);
  const { user } = useAuthContext();
  const [searchParams] = useSearchParams();
  const chatId = searchParams.get("chatId");

  useEffect(() => {
    if (chatId) {
      fetchChatById(chatId)
        .then((data) => setActiveChat(data.chat || data))
        .catch((err) => console.error("Error loading chat:", err));
    }
  }, [chatId]);

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-bg md:rounded-lg overflow-hidden border border-border transition-colors duration-300">
      {/* Chat List (hidden when chat is active on mobile) */}
      <div
        className={`${
          activeChat ? "hidden md:block" : "block"
        } md:w-1/3 w-full border-r border-border bg-bg transition-all`}
      >
        <ChatList
          onSelectChat={setActiveChat}
          activeChatId={activeChat?._id}
          currentUserId={user._id}
        />
      </div>

      {/* Chat Window (hidden when no chat selected on mobile) */}
      <div
        className={`${
          activeChat ? "block" : "hidden md:block"
        } flex-1 bg-bg transition-all`}
      >
        {activeChat ? (
          <ChatWindow
            chat={activeChat}
            currentUser={user}
            onBack={() => setActiveChat(null)}
          />
        ) : (
          <div className="card flex items-center justify-center h-full text-muted text-sm">
            Select a chat to start messaging
          </div>
        )}
      </div>
    </div>
  );
}
