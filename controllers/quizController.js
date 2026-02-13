export const quizController = {
  /**
   * Submit quiz data and create a session
   * POST /api/quiz/submit
   */
  submitQuiz: async (req, res, next) => {
    try {
      const quizData = req.body;
      
      // Generate mock session ID (will be replaced with real session creation)
      const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      res.status(201).json({
        success: true,
        message: 'Quiz submitted successfully',
        data: {
          sessionId,
          quizData: {
            name: quizData.name,
            dateOfBirth: quizData.dateOfBirth,
            timeOfBirth: quizData.timeOfBirth,
            birthLocation: quizData.birthLocation,
            gender: quizData.gender,
            concern: quizData.concern,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  },
};
