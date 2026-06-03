import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';

const createMessageSchema = z.object({
    content: z.string().min(1),
    roomId: z.number().int().positive(),
});

export const createMessage = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { content, roomId } = createMessageSchema.parse(req.body);
        const userId = req.user!.id;

        // Verify room exists
        const room = await prisma.room.findUnique({
            where: { id: roomId },
        });

        if (!room) {
            throw new AppError(404, 'Room not found');
        }

        const message = await prisma.message.create({
            data: {
                content,
                roomId,
                userId,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
            },
        });

        res.status(201).json({
            status: 'success',
            data: { message },
        });
    } catch (error) {
        next(error);
    }
};

export const getMessagesByRoom = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const roomId = parseInt(req.params.roomId);

        const messages = await prisma.message.findMany({
            where: { roomId },
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'asc',
            },
        });

        res.status(200).json({
            status: 'success',
            results: messages.length,
            data: { messages },
        });
    } catch (error) {
        next(error);
    }
};
