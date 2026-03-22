import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'rakshak-secret';

interface AuthenticatedSocket extends Socket {
  user?: {
    id: number;
    username: string;
    role: string;
  };
}

export function setupSocket(io: Server): void {
  // Authentication middleware
  io.use((socket: AuthenticatedSocket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { id: number; username: string; role: string };
      socket.user = decoded;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`✓ Client connected: ${socket.user?.username} (${socket.id})`);

    // Join user to role-specific room
    if (socket.user?.role) {
      socket.join(`role:${socket.user.role}`);
    }

    // Join user to their personal room
    socket.join(`user:${socket.user?.id}`);

    // Handle subscribing to specific channels
    socket.on('subscribe', (channel: string) => {
      socket.join(channel);
      console.log(`${socket.user?.username} subscribed to ${channel}`);
    });

    socket.on('unsubscribe', (channel: string) => {
      socket.leave(channel);
      console.log(`${socket.user?.username} unsubscribed from ${channel}`);
    });

    // Handle asset position updates from client
    socket.on('asset:position', (data: { asset_id: string; lat: number; lng: number }) => {
      io.emit('asset:update', data);
    });

    // Handle manual alert creation
    socket.on('alert:create', (data: { alert_type: string; severity: string; message: string }) => {
      io.emit('alert:new', {
        ...data,
        id: Date.now(),
        acknowledged: false,
        created_at: new Date().toISOString()
      });
    });

    socket.on('disconnect', (reason) => {
      console.log(`✗ Client disconnected: ${socket.user?.username} (${reason})`);
    });

    // Send connection confirmation
    socket.emit('connected', {
      message: 'Connected to RAKSHAK real-time server',
      user: socket.user,
      serverTime: new Date().toISOString()
    });
  });

  // Periodic threat level broadcast (every 30 seconds)
  setInterval(() => {
    const threatLevels = ['low', 'medium', 'high', 'critical'];
    const randomLevel = threatLevels[Math.floor(Math.random() * threatLevels.length)];

    io.emit('threat:update', {
      level: randomLevel,
      timestamp: new Date().toISOString()
    });
  }, 30000);
}