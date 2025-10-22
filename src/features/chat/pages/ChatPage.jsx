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
    <div className="flex flex-col w-full h-[calc(85vh-4rem)] md:rounded-lg border border-border bg-bg overflow-hidden transition-all duration-300">
      <div className="flex flex-1 h-full">
        {/* Chat List */}
        <div
          className={`${
            activeChat ? "hidden md:flex" : "flex"
          } flex-col w-full md:w-1/3 border-r border-border bg-bg`}
        >
          <div className="flex-1 overflow-y-auto">
            <ChatList
              onSelectChat={setActiveChat}
              activeChatId={activeChat?._id}
              currentUserId={user._id}
            />
          </div>
        </div>

        {/* Chat Window */}
        <div
          className={`${
            activeChat ? "flex" : "hidden md:flex"
          } flex-1 flex-col bg-bg`}
        >
          {activeChat ? (
            <ChatWindow
              chat={activeChat}
              currentUser={user}
              onBack={() => setActiveChat(null)}
            />
          ) : (
            <div className="flex items-center justify-center w-full h-full text-muted text-sm">
              Select a chat to start messaging
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
