import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma';
import { AppError } from './errorHandler';

interface JwtPayload {
    userId: number;
}

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: number;
                username: string;
                email: string;
            };
        }
    }
}

export const protect = async (req: Request, res: Response, next: NextFunction) => {
    try {
        let token;

        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer')
        ) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            throw new AppError(401, 'You are not logged in. Please log in to get access.');
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;

        const currentUser = await prisma.user.findUnique({
            where: { id: decoded.userId },
        });

        if (!currentUser) {
            throw new AppError(401, 'The user belonging to this token no longer exists.');
        }

        req.user = {
            id: currentUser.id,
            username: currentUser.username,
            email: currentUser.email,
        };

        next();
    } catch (error) {
        next(new AppError(401, 'Invalid token. Please log in again.'));
    }
};
