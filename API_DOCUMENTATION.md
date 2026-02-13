# API Documentation

Complete API endpoint documentation for the VSL Backend.

## Base URL
```
http://localhost:3001/api
```

## Health Check

### GET /api/health
Check if the server is running.

**Response:**
```json
{
  "status": "ok",
  "message": "Backend server is running",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "1.0.0"
}
```

---

## Quiz Routes

### POST /api/quiz/submit
Submit quiz data (name, DOB, time, location, gender, concern).

**Request Body:**
```json
{
  "name": "John Doe",
  "dateOfBirth": "1990-01-15",
  "timeOfBirth": "14:30",
  "birthLocation": {
    "name": "New York, NY",
    "lat": 40.7128,
    "lng": -74.0060
  },
  "gender": "other",
  "concern": "finance"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Quiz submitted successfully",
  "data": {
    "sessionId": "session_1234567890_abc123",
    "quizData": {
      "name": "John Doe",
      "dateOfBirth": "1990-01-15",
      "timeOfBirth": "14:30",
      "birthLocation": {
        "name": "New York, NY",
        "lat": 40.7128,
        "lng": -74.0060
      },
      "gender": "other",
      "concern": "finance"
    }
  }
}
```

**Validation:**
- `name`: Required, non-empty string
- `dateOfBirth`: Required
- `timeOfBirth`: Required
- `birthLocation`: Required with `lat` and `lng`
- `gender`: Required
- `concern`: Required, must be one of: `work`, `finance`, `love`, `general`

---

## Astrology Routes

### POST /api/astrology/calculate
Calculate natal chart from birth data.

**Request Body:**
```json
{
  "day": 15,
  "month": 1,
  "year": 1990,
  "hour": 14,
  "min": 30,
  "lat": 40.7128,
  "lon": -74.0060,
  "tzone": -5.0
}
```

**Response:**
```json
{
  "success": true,
  "message": "Chart calculated successfully",
  "data": {
    "sun": {
      "sign": "Capricorn",
      "degree": 15.5
    },
    "rising": {
      "sign": "Leo",
      "degree": 22.3
    },
    "moon": {
      "sign": "Scorpio",
      "degree": 8.7
    },
    "chartImageUrl": "https://example.com/chart/1234567890.png"
  }
}
```

**Validation:**
- `day`: Required, 1-31
- `month`: Required, 1-12
- `year`: Required, 1900-current year
- `hour`: Required, 0-23
- `min`: Required, 0-59
- `lat`: Required, -90 to 90
- `lon`: Required, -180 to 180

### GET /api/astrology/chart-image
Get natal chart image URL for a session.

**Query Parameters:**
- `sessionId` (required): Session ID

**Response:**
```json
{
  "success": true,
  "message": "Chart image retrieved successfully",
  "data": {
    "chartImageUrl": "https://example.com/chart/session_123.png"
  }
}
```

---

## Inworld TTS Routes

### POST /api/inworld/tts
Generate TTS audio from text.

**Request Body:**
```json
{
  "text": "Hello, this is a test.",
  "voiceId": "default"
}
```

**Response:**
```json
{
  "success": true,
  "message": "TTS generated successfully",
  "data": {
    "audioUrl": "https://example.com/audio/1234567890.mp3",
    "subtitles": [
      {
        "id": "1",
        "text": "Hello, this is a test.",
        "startTime": 0.0,
        "endTime": 2.5
      }
    ],
    "duration": 2,
    "voiceId": "default"
  }
}
```

**Validation:**
- `text`: Required, non-empty, max 2000 characters
- `voiceId`: Optional, defaults to "default"

### POST /api/inworld/tts/stream
Stream TTS audio chunks using Server-Sent Events.

**Request Body:**
```json
{
  "text": "Long text that will be chunked...",
  "voiceId": "default"
}
```

**Response:** Server-Sent Events stream
```
data: {"chunkIndex":0,"audioUrl":"...","subtitles":[...],"isLast":false}

data: {"chunkIndex":1,"audioUrl":"...","subtitles":[...],"isLast":true}
```

**Validation:**
- `text`: Required, non-empty
- `voiceId`: Optional, defaults to "default"

---

## Session Routes

### GET /api/session/:sessionId
Get session data by session ID.

**URL Parameters:**
- `sessionId` (required): Session ID

**Response:**
```json
{
  "success": true,
  "message": "Session retrieved successfully",
  "data": {
    "sessionId": "session_123",
    "userData": {
      "name": "John Doe",
      "dateOfBirth": "1990-01-15",
      "timeOfBirth": "14:30",
      "birthLocation": {
        "name": "New York, NY",
        "lat": 40.7128,
        "lng": -74.0060
      },
      "gender": "other",
      "concern": "finance"
    },
    "astrologyData": {
      "sun": { "sign": "Capricorn", "degree": 15.5 },
      "rising": { "sign": "Leo", "degree": 22.3 },
      "moon": { "sign": "Scorpio", "degree": 8.7 },
      "chartImageUrl": "https://example.com/chart/session_123.png"
    },
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### POST /api/session/create
Create a new session.

**Request Body:**
```json
{
  "userData": {
    "name": "John Doe",
    "dateOfBirth": "1990-01-15",
    "timeOfBirth": "14:30",
    "birthLocation": {
      "name": "New York, NY",
      "lat": 40.7128,
      "lng": -74.0060
    },
    "gender": "other",
    "concern": "finance"
  },
  "astrologyData": {
    "sun": { "sign": "Capricorn", "degree": 15.5 },
    "rising": { "sign": "Leo", "degree": 22.3 },
    "moon": { "sign": "Scorpio", "degree": 8.7 }
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Session created successfully",
  "data": {
    "sessionId": "session_1234567890_abc123",
    "userData": {...},
    "astrologyData": {...},
    "createdAt": "2024-01-01T00:00:00.000Z",
    "expiresAt": "2024-01-02T00:00:00.000Z"
  }
}
```

### DELETE /api/session/:sessionId
Delete a session.

**URL Parameters:**
- `sessionId` (required): Session ID

**Response:**
```json
{
  "success": true,
  "message": "Session deleted successfully",
  "data": {
    "sessionId": "session_123",
    "deletedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": {
    "message": "Error message",
    "errors": ["Validation error 1", "Validation error 2"]
  }
}
```

**Status Codes:**
- `400` - Bad Request (validation errors)
- `404` - Not Found
- `500` - Internal Server Error
