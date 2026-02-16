import express from 'express';
import quizRoutes from './quiz.js';
import astrologyRoutes from './astrology.js';
import inworldRoutes from './inworld.js';
import sessionRoutes from './session.js';
import vslRoutes from './vsl.js';

const router = express.Router();

router.use('/quiz', quizRoutes);
router.use('/astrology', astrologyRoutes);
router.use('/inworld', inworldRoutes);
router.use('/session', sessionRoutes);
router.use('/vsl', vslRoutes);

export default router;
