import express from 'express';
import { astrologyController } from '../controllers/astrologyController.js';

const router = express.Router();

router.post('/calculate', astrologyController.calculateChart);
router.get('/chart-image', astrologyController.getChartImage);

export default router;
