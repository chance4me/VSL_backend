import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/logger.js';
import apiRoutes from './routes/index.js';

dotenv.config();
console.log('DEBUG - dotenv loaded. INWORLD_API_KEY exists:', !!process.env.INWORLD_API_KEY);
console.log('DEBUG - INWORLD_API_KEY value:', process.env.INWORLD_API_KEY ? '***SET***' : 'UNDEFINED');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(requestLogger);

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Backend server is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

app.use('/api', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📚 API routes available at http://localhost:${PORT}/api`);
  console.log(`   - POST /api/quiz/submit`);
  console.log(`   - POST /api/astrology/calculate`);
  console.log(`   - GET  /api/astrology/chart-image`);
  console.log(`   - POST /api/inworld/tts`);
  console.log(`   - POST /api/inworld/tts/stream`);
  console.log(`   - GET  /api/session/:sessionId`);
  console.log(`   - POST /api/session/create`);
  console.log(`   - DELETE /api/session/:sessionId`);
});
