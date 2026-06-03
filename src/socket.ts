import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';

let io: Server;

/**
 * Initialize Socket.IO server with the HTTP server
 */
export function initializeSocket(httpServer: HttpServer): Server {
    io = new Server(httpServer, {
        cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:3000',
            methods: ['GET', 'POST'],
            credentials: true
        }
    });

    // Connection handler
    io.on('connection', (socket: Socket) => {
        console.log(`✅ User connected: ${socket.id}`);

        // Handle chat messages - broadcast to all users
        socket.on('send_message', (data: { username: string; message: string }) => {
            console.log(`📨 Message from ${data.username}: ${data.message}`);

            // Broadcast message to all connected clients (including sender)
            io.emit('receive_message', {
                id: Date.now().toString(),
                username: data.username,
                message: data.message,
                timestamp: new Date().toISOString()
            });
        });

        // Handle disconnection
        socket.on('disconnect', (reason: string) => {
            console.log(`❌ User disconnected: ${socket.id} - Reason: ${reason}`);
        });
    });

    console.log('🔌 Socket.IO initialized');
    return io;
}

/**
 * Get the Socket.IO server instance
 */
export function getIO(): Server {
    if (!io) {
        throw new Error('Socket.IO not initialized. Call initializeSocket first.');
    }
    return io;
}
