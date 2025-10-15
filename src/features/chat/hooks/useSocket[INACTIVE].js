import { useEffect } from "react";
import { initSocket, getSocket } from "../utils/socket";
import { SOCKET_EVENTS } from "../constants";

console.log(getSocket);

export default function useSocket(userToken, onNewMessage) {
  useEffect(() => {
    if (!userToken) return;
    const socket = initSocket(userToken);

    socket.on(SOCKET_EVENTS.NEW_MESSAGE, (msg) => {
      onNewMessage && onNewMessage(msg);
    });

    return () => {
      socket.off(SOCKET_EVENTS.NEW_MESSAGE);
      socket.disconnect();
    };
  }, [userToken, onNewMessage]);
}
