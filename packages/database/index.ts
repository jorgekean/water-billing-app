import { PrismaClient } from '@prisma/client';

export { PrismaClient };
// Adding a dummy export helps us verify if the link is working
export const connectionStatus = "Database package linked successfully";