const { Server } = require('socket.io');
const EmailAddress = require('../models/EmailAddress');
const { hashToken } = require('../services/emailGenerator');

let ioInstance = null;

function getInboxRoom(email) {
  return `inbox:${String(email).toLowerCase().trim()}`;
}

function initSocket(httpServer, allowedOrigins) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  ioInstance.on('connection', (socket) => {
    socket.on('join_inbox', async ({ email, token } = {}) => {
      try {
        if (!email || !token) {
          socket.emit('inbox_error', { message: 'Email and token are required.' });
          return;
        }

        const normalizedEmail = String(email).toLowerCase().trim();
        const tokenHash = hashToken(token);

        const record = await EmailAddress.findOne({
          email: normalizedEmail,
          tokenHash,
          isActive: true,
          expiresAt: { $gt: new Date() },
        }).lean();

        if (!record) {
          socket.emit('inbox_error', { message: 'Invalid or expired inbox credentials.' });
          return;
        }

        // Leave any previous inbox rooms on this socket
        for (const room of socket.rooms) {
          if (room.startsWith('inbox:')) {
            socket.leave(room);
          }
        }

        const roomName = getInboxRoom(normalizedEmail);
        socket.join(roomName);
        socket.emit('inbox_joined', { email: normalizedEmail });
      } catch (err) {
        console.error('[socket] join_inbox error:', err.message);
        socket.emit('inbox_error', { message: 'Failed to join inbox room.' });
      }
    });

    socket.on('leave_inbox', ({ email } = {}) => {
      if (email) {
        socket.leave(getInboxRoom(email));
      }
    });
  });

  return ioInstance;
}

function emitNewMessage(emailAddress, messagePayload) {
  if (!ioInstance) return;
  ioInstance.to(getInboxRoom(emailAddress)).emit('new_email', messagePayload);
}

function emitInboxCleared(emailAddress) {
  if (!ioInstance) return;
  ioInstance.to(getInboxRoom(emailAddress)).emit('inbox_cleared', { email: emailAddress });
}

function emitMessageDeleted(emailAddress, messageId) {
  if (!ioInstance) return;
  ioInstance.to(getInboxRoom(emailAddress)).emit('message_deleted', { id: messageId });
}

module.exports = {
  initSocket,
  emitNewMessage,
  emitInboxCleared,
  emitMessageDeleted,
};
