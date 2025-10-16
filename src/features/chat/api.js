import API from "../../api/axios";

export async function fetchChats() {
  // GET /api/chats -> returns { success, message, data: [{ chat, lastMessage, unreadCount }] }
  const { data } = await API.get("/chats");
  return data.data || [];
}

export async function fetchChatById(chatId) {
  const { data } = await API.get(`/chats/${chatId}`);
  // data.data = { chat, lastMessage }
  return data.data;
}

export async function sendMessage({
  receiverId,
  content,
  chatId,
  request,
  type = "text",
  attachments = [],
}) {
  const { data } = await API.post("/messages/send", {
    receiverId,
    content,
    chatId,
    request,
    type,
    attachments,
  });
  // data.data = populated message
  return data.data;
}

export async function fetchMessages(chatId, { page = 1, limit = 20 } = {}) {
  const { data } = await API.get(`/messages/${chatId}`, {
    params: { page, limit },
  });
  // Backend uses sendPaginatedResponse -> contains data.messages and metadata
  return data; // return full response (data.data etc.)
}

export async function markMessageRead(messageId) {
  const { data } = await API.patch(`/messages/${messageId}/read`);
  return data;
}

export async function bulkMarkMessagesRead(chatId, read = true) {
  const { data } = await API.patch("/messages/read/bulk", { chatId, read });
  return data;
}

export async function bulkMarkMessagesDelivered(chatId) {
  const { data } = await API.patch("/messages/delivered/bulk", { chatId });
  return data;
}

export async function deleteMessage(messageId) {
  const { data } = await API.delete(`/messages/${messageId}`);
  return data;
}
