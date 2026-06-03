import express from 'express';
import { createRoom, getAllRooms, getRoom, deleteRoom } from '../controllers/room.controller';
import { protect } from '../middleware/auth.middleware';

const router = express.Router();

router.use(protect);

router.route('/')
    .get(getAllRooms)
    .post(createRoom);

router.route('/:id')
    .get(getRoom)
    .delete(deleteRoom);

export default router;
