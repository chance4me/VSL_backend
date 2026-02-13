import express from 'express';
import { inworldController } from '../controllers/inworldController.js';

const router = express.Router();

router.post('/tts', inworldController.generateTTS);
router.post('/tts/stream', inworldController.streamTTS);

export default router;
