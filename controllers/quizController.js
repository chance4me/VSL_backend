export const quizController = {
  submitQuiz: async (req, res, next) => {
    try {
      const quizData = req.body;
      
      res.json({
        success: true,
        message: 'Quiz submitted successfully',
        data: {
          sessionId: 'mock-session-id',
          quizData,
        },
      });
    } catch (error) {
      next(error);
    }
  },
};
