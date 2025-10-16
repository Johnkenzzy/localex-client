import { Check, CheckCheck, Clock } from "lucide-react";

export default function MessageBubble({ message, isMine }) {
  const getStatusIcon = () => {
    if (!isMine) return null; // only show for user's messages

    if (message.sending) {
      // local optimistic flag (before backend confirmation)
      return <Clock className="w-3 h-3 inline ml-1 text-blue-200" />;
    }

    if (message.read) {
      return <CheckCheck className="w-3 h-3 inline ml-1 text-blue-300" />;
    }

    if (message.delivered) {
      return <CheckCheck className="w-3 h-3 inline ml-1 text-gray-300" />;
    }

    return <Check className="w-3 h-3 inline ml-1 text-gray-300" />;
  };

  return (
    <div
      className={`flex ${
        isMine ? "justify-end" : "justify-start"
      } transition-all`}
    >
      <div
        className={`max-w-xs md:max-w-md px-4 py-2 rounded-2xl shadow-sm text-sm ${
          isMine
            ? "bg-blue-600 text-white rounded-br-none"
            : "bg-white text-gray-800 rounded-bl-none"
        }`}
      >
        <p className="break-words">{message.content}</p>

        <div
          className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
            isMine ? "text-blue-100" : "text-gray-400"
          }`}
        >
          <span>
            {new Date(message.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
          {getStatusIcon()}
        </div>
      </div>
    </div>
  );
}
