import { validateQuizData, validateBirthData as validateBirth } from '../utils/validation.js';

export const validateQuizSubmission = (req, res, next) => {
  const validation = validateQuizData(req.body);
  
  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Validation failed',
        errors: validation.errors,
      },
    });
  }
  
  next();
};

export const validateBirthData = (req, res, next) => {
  const validation = validateBirth(req.body);
  
  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Validation failed',
        errors: validation.errors,
      },
    });
  }
  
  next();
};

export const validateSessionId = (req, res, next) => {
  const sessionId = req.params.sessionId || req.query.sessionId;
  if (!sessionId || (typeof sessionId === 'string' && sessionId.trim().length === 0)) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Session ID is required',
      },
    });
  }
  
  next();
};
