import Fastify from 'fastify';
import cors from '@fastify/cors';
import { PrismaClient } from '../../../packages/database/index.js';

const fastify = Fastify({
    logger: {
        transport: {
            target: 'pino-pretty', // Makes logs readable in the terminal
            options: { colorize: true }
        }
    }
});

// console.log(connectionStatus);
const prisma = new PrismaClient();

// Register CORS so your React app on port 3000 can talk to port 3001
fastify.register(cors, {
    origin: '*'
});

// The Batch Sync Endpoint
fastify.post('/api/sync/readings', async (request, reply) => {
    const readings = request.body as any[];

    try {
        // We map the incoming PWA payload to match the Prisma schema
        const prismaPayload = readings.map(r => ({
            id: r.id,
            subscriberId: r.subscriberId,
            readerId: "dummy-reader-id", // Hardcoded until we do Auth
            previousReading: 0,          // Dummy data for testing
            currentReading: r.currentReading,
            consumption: r.currentReading,
            amountDue: r.currentReading * 15, // Dummy calculation
            readAt: new Date(r.readAt),
            syncedAt: new Date(),
        }));

        // Insert the batch. skipDuplicates prevents double-billing!
        const result = await prisma.meterReading.createMany({
            data: prismaPayload,
            skipDuplicates: true,
        });

        return reply.send({ success: true, inserted: result.count });
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ success: false, error: 'Sync failed' });
    }
});

fastify.listen({ port: 3001 }, (err) => {
    if (err) {
        fastify.log.error(err);
        process.exit(1);
    }
});