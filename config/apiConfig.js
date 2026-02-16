
import dotenv from 'dotenv';
dotenv.config();

export const astrologyConfig = {
  baseUrl: process.env.ASTROLOGY_API_BASE_URL || 'https://json.astrologyapi.com/v1',
  userId: process.env.ASTROLOGY_API_USER_ID,
  apiKey: process.env.ASTROLOGY_API_KEY,
  getAuthHeader: () => {
    if (!astrologyConfig.userId || !astrologyConfig.apiKey) {
      throw new Error('Astrology API credentials not configured');
    }
    const auth = Buffer.from(`${astrologyConfig.userId}:${astrologyConfig.apiKey}`).toString('base64');
    return `Basic ${auth}`;
  },
};

export const inworldConfig = {
  baseUrl: process.env.INWORLD_API_BASE_URL || 'https://api.inworld.ai',
  apiKey: process.env.INWORLD_API_KEY,
  getAuthHeader: () => {
    if (!inworldConfig.apiKey) {
      throw new Error('Inworld API key not configured');
    }
    return `Basic ${inworldConfig.apiKey}`;
  },
};
