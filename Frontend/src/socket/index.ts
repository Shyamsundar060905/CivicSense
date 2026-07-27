import { io, Socket } from 'socket.io-client';
import type { Issue } from '../types';

interface ServerToClientEvents {
  new_issue: (issue: Issue) => void;

  notification: () => void;
}

interface ClientToServerEvents {
  register_location: (coords: { lat: number; lng: number }) => void;

  register_user: (userId: string) => void;
}

type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socket: TypedSocket | null = null;

export const initClientSocket = (serverUrl: string): TypedSocket => {
  if (socket) return socket;

  socket = io(serverUrl, {
    transports: ['websocket'],
    autoConnect: true,
  });

  socket.on('connect', () => {
    console.log('connected:', socket!.id);
  });

  return socket;
};

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const getClientSocket = () => initClientSocket(SOCKET_URL);

export const registerLocation = (lat: number, lng: number) => {
  getClientSocket().emit('register_location', { lat, lng });
};

export const registerUser = (userId: string) => {
  getClientSocket().emit('register_user', userId);
};

export const onNotification = (callback: () => void) => {
  getClientSocket().on('notification', callback);
};

export const offNotification = (callback: () => void) => {
  getClientSocket().off('notification', callback);
};
