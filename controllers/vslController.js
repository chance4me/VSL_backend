import axios from 'axios'
import { vslService } from '../services/vslService.js'
import { personalizeAllSubtitles } from '../utils/subtitlePersonalizer.js'
import { inworldService } from '../services/inworldService.js'
import { astrologyService } from '../services/astrologyService.js'

export const vslController = {
  getInitialData: async (req, res, next) => {
    try {
      const { sessionId } = req.body

      if (!sessionId) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Session ID is required',
          },
        })
      }

      const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3001'
      const sessionResponse = await axios.get(`${apiBaseUrl}/api/session/${sessionId}`)
      if (!sessionResponse.data?.success || !sessionResponse.data?.data) {
        return res.status(404).json({
          success: false,
          error: {
            message: 'Session not found',
          },
        })
      }

      const sessionData = sessionResponse.data.data
      const userData = sessionData.userData
      let astrologyData = sessionData.astrologyData

      if (!userData) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'User data not found in session',
          },
        })
      }

      if (!astrologyData) {
        const birthData = {
          day: new Date(userData.dateOfBirth).getDate(),
          month: new Date(userData.dateOfBirth).getMonth() + 1,
          year: new Date(userData.dateOfBirth).getFullYear(),
          hour: parseInt(userData.timeOfBirth.split(':')[0]),
          min: parseInt(userData.timeOfBirth.split(':')[1]),
          lat: userData.birthLocation.lat,
          lon: userData.birthLocation.lng,
          tzone: userData.birthLocation.timezone || -5.0,
        }
        astrologyData = await astrologyService.getChartData(birthData)
        
        if (!astrologyData.chartImageUrl) {
          const chartImageUrl = await astrologyService.getChartImage(birthData)
          astrologyData.chartImageUrl = chartImageUrl
        }
      }

      const personalizedSubtitles = personalizeAllSubtitles(userData, astrologyData)

      res.json({
        success: true,
        data: {
          name: userData.name,
          dateOfBirth: userData.dateOfBirth,
          sunSign: astrologyData.sun?.sign,
          moonSign: astrologyData.moon?.sign,
          risingSign: astrologyData.rising?.sign,
          chartImageUrl: astrologyData.chartImageUrl,
          subtitleContent: personalizedSubtitles,
        },
      })
    } catch (error) {
      next(error)
    }
  },

  getScreenAudio: async (req, res, next) => {
    try {
      const { sceneId, screenId, subtitleText, voiceId = 'Hades' } = req.body

      if (!sceneId || !screenId || !subtitleText) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Scene ID, Screen ID, and subtitle text are required',
          },
        })
      }

      if (subtitleText.length > 2000) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Subtitle text must be 2000 characters or less',
          },
        })
      }

      const result = await inworldService.generateTTSChunk(subtitleText, voiceId, 0)

      res.json({
        success: true,
        data: {
          sceneId,
          screenId,
          audioUrl: result.audioUrl,
          subtitle: {
            id: result.subtitles[0]?.id || `subtitle-${screenId}`,
            text: subtitleText,
            startTime: result.subtitles[0]?.startTime || 0,
            endTime: result.subtitles[0]?.endTime || result.duration,
            position: 'bottom',
            words: result.subtitles[0]?.words || [],
          },
          duration: result.duration,
        },
      })
    } catch (error) {
      console.error('[VSL Controller] Error generating screen audio:', error)
      res.status(500).json({
        success: false,
        error: {
          message: error.message || 'Failed to generate screen audio',
          retriesExhausted: true,
        },
      })
    }
  },
}
