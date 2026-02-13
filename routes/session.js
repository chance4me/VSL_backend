import express from 'express';
import { sessionController } from '../controllers/sessionController.js';
import { validateSessionId } from '../middleware/validateRequest.js';

const router = express.Router();

/**
 * @route   GET /api/session/:sessionId
 * @desc    Get session data by session ID
 * @access  Public
 * @params  { sessionId }
 */
router.get('/:sessionId', validateSessionId, sessionController.getSession);

/**
 * @route   POST /api/session/create
 * @desc    Create a new session
 * @access  Public
 * @body    { userData, astrologyData }
 */
router.post('/create', sessionController.createSession);

/**
 * @route   DELETE /api/session/:sessionId
 * @desc    Delete a session
 * @access  Public
 * @params  { sessionId }
 */
router.delete('/:sessionId', validateSessionId, sessionController.deleteSession);

export default router;
