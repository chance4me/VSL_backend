import { personalizeSubtitles, getFullTextFromSubtitles } from '../utils/subtitlePersonalizer.js'
import { inworldService } from './inworldService.js'
import { astrologyService } from './astrologyService.js'
import axios from 'axios'

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3001'

export const vslService = {
  generateSceneAudio: async (sessionId, sceneId) => {
    try {
      const sessionResponse = await axios.get(`${API_BASE_URL}/api/session/${sessionId}`)
      if (!sessionResponse.data?.success || !sessionResponse.data?.data) {
        throw new Error('Failed to retrieve session data')
      }

      const sessionData = sessionResponse.data.data
      const userData = sessionData.userData
      const astrologyData = sessionData.astrologyData

      if (!userData) {
        throw new Error('User data not found in session')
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
        const calculatedAstrology = await astrologyService.getChartData(birthData)
        Object.assign(astrologyData || {}, calculatedAstrology)
      }

      const personalizedSubtitles = personalizeSubtitles(sceneId, userData, astrologyData)
      if (personalizedSubtitles.length === 0) {
        throw new Error(`No subtitle templates found for scene: ${sceneId}`)
      }

      const fullText = getFullTextFromSubtitles(personalizedSubtitles)
      const ttsResult = await inworldService.generateTTS(fullText, 'Hades')

      const synchronizedSubtitles = vslService.synchronizeSubtitlesWithAudio(
        personalizedSubtitles,
        ttsResult.subtitles,
        ttsResult.duration
      )

      return {
        audioUrl: ttsResult.audioUrl,
        subtitles: synchronizedSubtitles,
        duration: ttsResult.duration,
        voiceId: 'Hades',
      }
    } catch (error) {
      console.error('Error generating scene audio:', error)
      throw error
    }
  },

  synchronizeSubtitlesWithAudio: (templateSubtitles, audioSubtitles, audioDuration) => {
    if (!audioSubtitles || audioSubtitles.length === 0) {
      return templateSubtitles.map(sub => ({
        ...sub,
        startTime: 0,
        endTime: audioDuration,
      }))
    }

    const audioWords = []
    audioSubtitles.forEach(subtitle => {
      if (subtitle.words && subtitle.words.length > 0) {
        audioWords.push(...subtitle.words)
      } else {
        const words = subtitle.text.split(' ')
        words.forEach((word, index) => {
          const wordDuration = (subtitle.endTime - subtitle.startTime) / words.length
          audioWords.push({
            text: word,
            startTime: subtitle.startTime + (index * wordDuration),
            endTime: subtitle.startTime + ((index + 1) * wordDuration),
          })
        })
      }
    })

    let audioWordIndex = 0
    const synchronized = templateSubtitles.map((template, index) => {
      const templateWords = template.text.split(' ')
      const templateWordCount = templateWords.length
      
      if (audioWordIndex >= audioWords.length) {
        return {
          ...template,
          startTime: 0,
          endTime: audioDuration,
        }
      }

      const startTime = audioWords[audioWordIndex]?.startTime || 0
      const endWordIndex = Math.min(audioWordIndex + templateWordCount - 1, audioWords.length - 1)
      const endTime = audioWords[endWordIndex]?.endTime || audioDuration

      audioWordIndex = endWordIndex + 1

      return {
        ...template,
        startTime,
        endTime,
        words: audioWords.slice(audioWordIndex - templateWordCount, audioWordIndex),
      }
    })

    return synchronized
  },
}
