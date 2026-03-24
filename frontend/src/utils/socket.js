import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000'; // Match backend port

export const socket = io(SOCKET_URL, {
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000
});

export const connectSocket = (email) => {
  if (!socket.connected) {
    socket.connect();
    if (email) {
      socket.emit('join-room', email);
      console.log(`Socket connecting and joining room: ${email}`);
    } else {
      console.log('Socket connecting (no room joined yet)');
    }
  }
};

export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
    console.log('Socket disconnected');
  }
};

export const subscribeToStatusUpdate = (role, email, callback) => {
  const eventName = role === 'teacher' ? 'teacher-status-updated' : 'student-status-updated';
  socket.on(eventName, (data) => {
    console.log(`Socket received status update for ${role}:`, data);
    callback(data);
  });
  return () => {
    socket.off(eventName, callback);
  };
};

export default socket;
