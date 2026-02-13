import express from 'express';
import { sessionController } from '../controllers/sessionController.js';

const router = express.Router();

router.get('/:sessionId', sessionController.getSession);
router.post('/create', sessionController.createSession);
router.delete('/:sessionId', sessionController.deleteSession);

export default router;
