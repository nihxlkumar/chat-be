import express from 'express';
import { sendDM, getDMs } from '../controllers/dm.controller';
import { protect } from '../middleware/auth.middleware';

const router = express.Router();

router.use(protect);

router.post('/', sendDM);
router.get('/:userId', getDMs);

export default router;
