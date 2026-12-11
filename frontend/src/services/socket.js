import { io } from 'socket.io-client';

const SOCKET_URL = (
  import.meta.env.VITE_SOCKET_URL ||
  import.meta.env.VITE_API_URL ||
  ''
).replace(/\/$/, '');

let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io(SOCKET_URL || undefined, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1500,
    });
  }
  return socket;
}
