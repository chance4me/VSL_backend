import axios from 'axios';
import { astrologyService } from '../services/astrologyService.js';

export const astrologyController = {
  /**
   * Calculate natal chart from birth data
   * POST /api/astrology/calculate
   */
  calculateChart: async (req, res, next) => {
    try {
      const { day, month, year, hour, min, lat, lon, tzone } = req.body;
      
      const chartData = await astrologyService.getChartData({
        day,
        month,
        year,
        hour,
        min,
        lat,
        lon,
        tzone,
      });
      
      res.json({
        success: true,
        message: 'Chart calculated successfully',
        data: chartData,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get chart image URL for a session
   * GET /api/astrology/chart-image?sessionId=xxx
   * Or with birth data: GET /api/astrology/chart-image?day=15&month=1&year=1990&hour=14&min=30&lat=40.7128&lon=-74.0060&tzone=-5.0
   */
  getChartImage: async (req, res, next) => {
    try {
      const { sessionId, day, month, year, hour, min, lat, lon, tzone } = req.query;
      let birthData = null;
      if (day && month && year && hour !== undefined && min !== undefined && lat && lon && tzone) {
        birthData = {
          day: parseInt(day),
          month: parseInt(month),
          year: parseInt(year),
          hour: parseInt(hour),
          min: parseInt(min),
          lat: parseFloat(lat),
          lon: parseFloat(lon),
          tzone: parseFloat(tzone),
        };
      } else if (sessionId) {
        try {
          const baseUrl = process.env.API_BASE_URL || 'http://localhost:3001';
          const sessionResponse = await axios.get(`${baseUrl}/api/session/${sessionId}`);
          if (sessionResponse.data?.success && sessionResponse.data?.data?.userData) {
            const userData = sessionResponse.data.data.userData;
            const dateOfBirth = new Date(userData.dateOfBirth);
            const [timeHour, timeMin] = userData.timeOfBirth.split(':').map(Number);
            
            birthData = {
              day: dateOfBirth.getDate(),
              month: dateOfBirth.getMonth() + 1,
              year: dateOfBirth.getFullYear(),
              hour: timeHour,
              min: timeMin,
              lat: userData.birthLocation.lat,
              lon: userData.birthLocation.lng,
              tzone: userData.birthLocation.timezone || -5.0,
            };
          }
        } catch (sessionError) {
          return res.status(400).json({
            success: false,
            error: {
              message: 'Could not retrieve session data. Please provide birth data or valid session ID.',
            },
          });
        }
      }
      
      if (!birthData) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Session ID or birth data (day, month, year, hour, min, lat, lon, tzone) is required',
          },
        });
      }
      
      const chartImageUrl = await astrologyService.getChartImage(birthData, sessionId || null);
      
      res.json({
        success: true,
        message: 'Chart image retrieved successfully',
        data: {
          chartImageUrl,
        },
      });
    } catch (error) {
      next(error);
    }
  },
};
