import express from 'express';
import { inworldController } from '../controllers/inworldController.js';

const router = express.Router();

/**
 * @route   POST /api/inworld/tts
 * @desc    Generate TTS audio from text
 * @access  Public
 * @body    { text, voiceId }
 */
router.post('/tts', inworldController.generateTTS);

/**
 * @route   POST /api/inworld/tts/stream
 * @desc    Stream TTS audio chunks (Server-Sent Events)
 * @access  Public
 * @body    { text, voiceId }
 */
router.post('/tts/stream', inworldController.streamTTS);

export default router;
