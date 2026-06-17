// src/services/socket.js
import { io } from 'socket.io-client';

// Connect explicitly to port 8001 where your main.py is listening
const socket = io('http://localhost:8001', {
  // Force websocket protocol immediately instead of polling fallback paths
  transports: ['websocket'],
  // Auto reconnect if the server drops
  autoConnect: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 2000
});

export default socket;