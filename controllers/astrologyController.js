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
   */
  getChartImage: async (req, res, next) => {
    try {
      const { sessionId } = req.query;
      
      if (!sessionId) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Session ID is required',
          },
        });
      }
      
      // Mock chart image (will be replaced with real chart image retrieval)
      res.json({
        success: true,
        message: 'Chart image retrieved successfully',
        data: {
          chartImageUrl: `https://example.com/chart/${sessionId}.png`,
        },
      });
    } catch (error) {
      next(error);
    }
  },
};
