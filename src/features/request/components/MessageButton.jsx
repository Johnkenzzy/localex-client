import { useNavigate } from "react-router-dom";
import useChat from "../../chat/hooks/useChat";

export function MessageButton({ receiverId, btnText="" }) {
  const navigate = useNavigate();
  const { sendMessage } = useChat();

  const handleMessage = async () => {
    try {
      const data = await sendMessage({
        receiverId,
        content: "Hi there!",
      });

      const chatId = data.chat;

      // Navigate to /chats with the chat open
      navigate(`/chats?chatId=${chatId}`);
    } catch (err) {
      console.error("Error starting chat:", err);
    }
  };

  return (
    <button
      onClick={handleMessage}
      className="flex-1 px-3 py-2 rounded-lg border border-border text-text hover:bg-bg-alt transition"
    >
      {btnText}
    </button>
  );
}
