import express from 'express';
import { createMessage, getMessagesByRoom } from '../controllers/message.controller';
import { protect } from '../middleware/auth.middleware';

const router = express.Router();

router.use(protect);

router.post('/', createMessage);
router.get('/room/:roomId', getMessagesByRoom);

export default router;
