import { inworldService } from '../services/inworldService.js';
import { chunkText } from '../utils/textChunker.js';

export const inworldController = {
  /**
   * Generate TTS audio from text
   * POST /api/inworld/tts
   */
  generateTTS: async (req, res, next) => {
    try {
      const { text, voiceId = 'Hades' } = req.body;
      if (!text || text.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Text is required',
          },
        });
      }
      
    
      const ttsData = await inworldService.generateTTS(text, voiceId);
      res.json({
        success: true,
        message: 'TTS generated successfully',
        data: ttsData,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Stream TTS audio chunks (Server-Sent Events)
   * POST /api/inworld/tts/stream
   */
  streamTTS: async (req, res, next) => {
    try {
      const { text, voiceId = 'Hades' } = req.body;
      
      if (!text || text.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Text is required',
          },
        });
      }
      
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      
      const textChunks = chunkText(text, 2000);
      
      if (textChunks.length === 0) {
        res.write(`data: ${JSON.stringify({
          error: 'Failed to chunk text',
        })}\n\n`);
        res.end();
        return;
      }
      
      let currentTime = 0;
      
      for (let i = 0; i < textChunks.length; i++) {
        try {
          const chunkResult = await inworldService.generateTTSChunk(
            textChunks[i],
            voiceId,
            i
          );
          
          const adjustedSubtitles = chunkResult.subtitles.map(subtitle => ({
            ...subtitle,
            startTime: subtitle.startTime + currentTime,
            endTime: subtitle.endTime + currentTime,
          }));
          
          const chunkDuration = chunkResult.duration || 
            (chunkResult.subtitles.length > 0
              ? chunkResult.subtitles[chunkResult.subtitles.length - 1].endTime
              : textChunks[i].length / 10);
          
          currentTime += chunkDuration;
          
          res.write(`data: ${JSON.stringify({
            chunkIndex: i,
            audioUrl: chunkResult.audioUrl,
            subtitles: adjustedSubtitles,
            duration: chunkDuration,
            isLast: i === textChunks.length - 1,
          })}\n\n`);
          
        } catch (chunkError) {
          res.write(`data: ${JSON.stringify({
            chunkIndex: i,
            error: chunkError.message || 'Failed to generate chunk',
            isLast: i === textChunks.length - 1,
        })}\n\n`);
        
          if (i === textChunks.length - 1) {
            break;
          }
        }
      }
      
      res.end();
    } catch (error) {
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          error: {
            message: error.message || 'Streaming failed',
          },
        });
      } else {
        res.write(`data: ${JSON.stringify({
          error: error.message || 'Streaming failed',
        })}\n\n`);
        res.end();
      }
    }
  },
};
