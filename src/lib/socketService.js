import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
  }

  connect(userId, token) {
    if (this.socket && this.isConnected) {
      return this.socket;
    }

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
    
    this.socket = io(API_URL, {
      query: { userId },
      auth: { token },
      withCredentials: true,
      transports: ['websocket', 'polling']
    });

    this.socket.on('connect', () => {
      console.log('Connected to notification server');
      this.isConnected = true;
      this.socket.emit('join', userId);
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from notification server');
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.isConnected = false;
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  onBatchMessage(callback) {
    if (this.socket) {
      this.socket.on('batchMessage', callback);
    }
  }

  offBatchMessage(callback) {
    if (this.socket) {
      this.socket.off('batchMessage', callback);
    }
  }

  getSocket() {
    return this.socket;
  }

  isSocketConnected() {
    return this.isConnected && this.socket?.connected;
  }
}

// Export singleton instance
export default new SocketService();
