import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';

const createRoomSchema = z.object({
    name: z.string().min(3),
});

export const createRoom = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name } = createRoomSchema.parse(req.body);

        const existingRoom = await prisma.room.findUnique({
            where: { name },
        });

        if (existingRoom) {
            throw new AppError(400, 'Room with this name already exists');
        }

        const room = await prisma.room.create({
            data: { name },
        });

        res.status(201).json({
            status: 'success',
            data: { room },
        });
    } catch (error) {
        next(error);
    }
};

export const getAllRooms = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const rooms = await prisma.room.findMany();

        res.status(200).json({
            status: 'success',
            results: rooms.length,
            data: { rooms },
        });
    } catch (error) {
        next(error);
    }
};

export const getRoom = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = parseInt(req.params.id);

        const room = await prisma.room.findUnique({
            where: { id },
        });

        if (!room) {
            throw new AppError(404, 'Room not found');
        }

        res.status(200).json({
            status: 'success',
            data: { room },
        });
    } catch (error) {
        next(error);
    }
};

export const deleteRoom = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = parseInt(req.params.id);

        await prisma.room.delete({
            where: { id },
        });

        res.status(204).json({
            status: 'success',
            data: null,
        });
    } catch (error) {
        next(error);
    }
};
