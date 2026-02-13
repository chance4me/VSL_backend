import express from 'express';
import { quizController } from '../controllers/quizController.js';
import { validateQuizSubmission } from '../middleware/validateRequest.js';

const router = express.Router();

/**
 * @route   POST /api/quiz/submit
 * @desc    Submit quiz data (name, DOB, time, location, gender, concern)
 * @access  Public
 * @body    { name, dateOfBirth, timeOfBirth, birthLocation, gender, concern }
 */
router.post('/submit', validateQuizSubmission, quizController.submitQuiz);

export default router;
