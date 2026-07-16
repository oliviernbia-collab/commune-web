import { io, Socket } from 'socket.io-client';

// Socket.IO partage le même serveur/port que l'API REST (voir backend/server.js).
const SOCKET_URL = 'http://localhost:4000';

let socket: Socket | null = null;

export const connectSocket = (): Socket => {
  if (socket?.connected) return socket;
  socket?.disconnect();

  // Le web s'authentifie par cookie httpOnly (auth_token), invisible en JS — pas de
  // token à passer explicitement, withCredentials fait suivre le cookie au handshake.
  // Transport laissé par défaut (polling puis upgrade websocket) : le polling initial
  // en XHR est le chemin le plus fiable pour l'envoi du cookie cross-origin.
  socket = io(SOCKET_URL, {
    withCredentials: true,
    reconnection: true,
  });
  return socket;
};

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
};

export const getSocket = (): Socket | null => socket;
