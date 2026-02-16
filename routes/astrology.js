import express from 'express';
import { astrologyController } from '../controllers/astrologyController.js';
import { validateBirthData, validateSessionId } from '../middleware/validateRequest.js';

const router = express.Router();

/**
 * @route   POST /api/astrology/calculate
 * @desc    Calculate natal chart (Sun, Rising, Moon signs)
 * @access  Public
 * @body    { day, month, year, hour, min, lat, lon, tzone }
 */
router.post('/calculate', validateBirthData, astrologyController.calculateChart);

/**
 * @route   GET /api/astrology/chart-image
 * @desc    Get natal chart image URL
 * @access  Public
 * @query   { sessionId } or { day, month, year, hour, min, lat, lon, tzone }
 */
router.get('/chart-image', astrologyController.getChartImage);

export default router;
