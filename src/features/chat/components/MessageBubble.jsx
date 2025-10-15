export default function MessageBubble({ message, isMine }) {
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
        <p
          className={`text-[10px] mt-1 ${
            isMine ? "text-blue-100" : "text-gray-400"
          }`}
        >
          {new Date(message.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>
    </div>
  );
}
