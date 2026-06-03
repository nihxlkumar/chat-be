import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';

const sendDMSchema = z.object({
    content: z.string().min(1),
    receiverId: z.number().int().positive(),
});

export const sendDM = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { content, receiverId } = sendDMSchema.parse(req.body);
        const senderId = req.user!.id;

        if (senderId === receiverId) {
            throw new AppError(400, 'You cannot send a DM to yourself');
        }

        // Verify receiver exists
        const receiver = await prisma.user.findUnique({
            where: { id: receiverId },
        });

        if (!receiver) {
            throw new AppError(404, 'Receiver not found');
        }

        const dm = await prisma.directMessage.create({
            data: {
                content,
                senderId,
                receiverId,
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
                receiver: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
            },
        });

        res.status(201).json({
            status: 'success',
            data: { dm },
        });
    } catch (error) {
        next(error);
    }
};

export const getDMs = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId1 = req.user!.id;
        const userId2 = parseInt(req.params.userId);

        const dms = await prisma.directMessage.findMany({
            where: {
                OR: [
                    { senderId: userId1, receiverId: userId2 },
                    { senderId: userId2, receiverId: userId1 },
                ],
            },
            include: {
                sender: {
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
            results: dms.length,
            data: { dms },
        });
    } catch (error) {
        next(error);
    }
};
