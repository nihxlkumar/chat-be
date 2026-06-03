import dotenv from 'dotenv';
import { createServer } from 'http';
import app from './app';
import prisma from './lib/prisma';
import { initializeSocket } from './socket';

dotenv.config();

const PORT = process.env.PORT || 3001;

async function main() {
    try {
        // Test database connection
        await prisma.$connect();
        console.log('✅ Successfully connected to the database');

        // Create HTTP server from Express app
        const httpServer = createServer(app);

        // Initialize Socket.IO
        initializeSocket(httpServer);

        // Start the server
        httpServer.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
            console.log(`🔌 Socket.IO listening for connections`);
        });
    } catch (error) {
        console.error('❌ Failed to connect to the database:', error);
        process.exit(1);
    }
}

main();
