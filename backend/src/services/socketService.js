const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

let io;
const connectedUsers = new Map();

const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication required'));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    logger.info(`User ${socket.userId} connected via socket`);
    connectedUsers.set(socket.userId, socket.id);

    socket.on('join-trip', (tripId) => {
      socket.join(`trip:${tripId}`);
      socket.to(`trip:${tripId}`).emit('user-joined', { userId: socket.userId });
      logger.info(`User ${socket.userId} joined trip room ${tripId}`);
    });

    socket.on('leave-trip', (tripId) => {
      socket.leave(`trip:${tripId}`);
      socket.to(`trip:${tripId}`).emit('user-left', { userId: socket.userId });
    });

    socket.on('itinerary-update', ({ tripId, update }) => {
      socket.to(`trip:${tripId}`).emit('itinerary-updated', { update, userId: socket.userId });
    });

    socket.on('trip-chat-message', ({ tripId, message }) => {
      io.to(`trip:${tripId}`).emit('new-trip-chat-message', {
        message,
        userId: socket.userId,
        timestamp: new Date(),
      });
    });

    socket.on('join-group', (groupId) => {
      socket.join(`group:${groupId}`);
    });

    socket.on('group-message', ({ groupId, message }) => {
      io.to(`group:${groupId}`).emit('new-group-message', {
        message,
        userId: socket.userId,
        timestamp: new Date(),
      });
    });

    socket.on('expense-added', ({ tripId, expense }) => {
      socket.to(`trip:${tripId}`).emit('expense-update', { expense, action: 'added' });
    });

    socket.on('vote-activity', ({ tripId, dayIndex, activityId, vote }) => {
      io.to(`trip:${tripId}`).emit('activity-voted', { dayIndex, activityId, vote, userId: socket.userId });
    });

    socket.on('cursor-move', ({ tripId, position }) => {
      socket.to(`trip:${tripId}`).emit('collaborator-cursor', { position, userId: socket.userId });
    });

    socket.on('disconnect', () => {
      connectedUsers.delete(socket.userId);
      logger.info(`User ${socket.userId} disconnected`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

const notifyUser = (userId, event, data) => {
  const socketId = connectedUsers.get(userId);
  if (socketId) {
    io.to(socketId).emit(event, data);
  }
};

const broadcastToTrip = (tripId, event, data) => {
  if (io) io.to(`trip:${tripId}`).emit(event, data);
};

module.exports = { initializeSocket, getIO, notifyUser, broadcastToTrip };
