export const SOCKET_EVENTS = {
  CONNECT: "connect",
  DISCONNECT: "disconnect",
  NEW_MESSAGE: "chat:new_message",
  MESSAGE_READ: "chat:message_read",
  TYPING: "chat:typing",
  STOP_TYPING: "chat:stop_typing",
  JOIN_ROOM: "chat:join_room",
  LEAVE_ROOM: "chat:leave_room",
};

export const MESSAGE_TYPES = {
  TEXT: "text",
  IMAGE: "image",
  VIDEO: "video",
  AUDIO: "audio",
  FILE: "file",
};
