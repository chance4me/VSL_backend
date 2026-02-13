# VSL Backend API

Express.js backend server for the Personalized Astrology VSL application.

## Project Structure

```
backend/
├── server.js              # Main server file
├── routes/                # API route definitions
│   ├── index.js           # Route aggregator
│   ├── quiz.js            # Quiz submission routes
│   ├── astrology.js       # Astrology API routes
│   ├── inworld.js         # Inworld TTS routes
│   └── session.js          # Session management routes
├── controllers/           # Route controllers
│   ├── quizController.js
│   ├── astrologyController.js
│   ├── inworldController.js
│   └── sessionController.js
├── services/              # Business logic services
│   └── (to be added)
├── middleware/            # Express middleware
│   ├── errorHandler.js    # Error handling
│   └── logger.js         # Request logging
├── utils/                # Utility functions
│   └── validation.js     # Input validation
└── config/               # Configuration
    └── apiConfig.js      # API configurations
```

## API Endpoints

### Health Check
- `GET /api/health` - Server health check

### Quiz
- `POST /api/quiz/submit` - Submit quiz data

### Astrology
- `POST /api/astrology/calculate` - Calculate natal chart
- `GET /api/astrology/chart-image` - Get chart image

### Inworld TTS
- `POST /api/inworld/tts` - Generate TTS audio
- `POST /api/inworld/tts/stream` - Stream TTS audio

### Session
- `GET /api/session/:sessionId` - Get session data
- `POST /api/session/create` - Create new session
- `DELETE /api/session/:sessionId` - Delete session

## Environment Variables

See `.env.example` for required environment variables.

## Running the Server

```bash
# Development
npm run dev

# Production
npm start
```

## Error Handling

All errors are handled by the error handler middleware and return consistent JSON responses:

```json
{
  "success": false,
  "error": {
    "message": "Error message"
  }
}
```
