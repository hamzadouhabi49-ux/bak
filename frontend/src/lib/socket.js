import { io } from "socket.io-client";
import { WS_BASE } from "./api";

let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io(WS_BASE, {
      path: "/api/socket.io",
      transports: ["websocket", "polling"],
      auth: { token: localStorage.getItem("bstudio_token") },
    });
  }
  return socket;
}

export function disconnectSocket() {
  if (socket) { socket.disconnect(); socket = null; }
}
