export const inworldController = {
  /**
   * Generate TTS audio from text
   * POST /api/inworld/tts
   */
  generateTTS: async (req, res, next) => {
    try {
      const { text, voiceId = 'default' } = req.body;
      
      if (!text || text.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Text is required',
          },
        });
      }
      
      if (text.length > 2000) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Text must be 2000 characters or less',
          },
        });
      }
      
      // Mock TTS generation (will be replaced with Inworld API call)
      const mockSubtitles = [
        {
          id: '1',
          text: text.substring(0, Math.min(50, text.length)),
          startTime: 0.0,
          endTime: 2.5,
        },
      ];
      
      res.json({
        success: true,
        message: 'TTS generated successfully',
        data: {
          audioUrl: `https://example.com/audio/${Date.now()}.mp3`,
          subtitles: mockSubtitles,
          duration: Math.ceil(text.length / 10), // Mock duration
          voiceId,
        },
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
      const { text, voiceId = 'default' } = req.body;
      
      if (!text || text.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Text is required',
          },
        });
      }
      
      // Set up Server-Sent Events
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering
      
      // Mock streaming (will be replaced with real Inworld streaming)
      const chunks = text.length > 2000 
        ? [text.substring(0, 2000), text.substring(2000)]
        : [text];
      
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const mockSubtitles = [
          {
            id: `${i + 1}`,
            text: chunk.substring(0, Math.min(50, chunk.length)),
            startTime: i * 2.5,
            endTime: (i + 1) * 2.5,
          },
        ];
        
        res.write(`data: ${JSON.stringify({
          chunkIndex: i,
          audioUrl: `https://example.com/audio/chunk_${i}_${Date.now()}.mp3`,
          subtitles: mockSubtitles,
          isLast: i === chunks.length - 1,
        })}\n\n`);
        
        // Simulate delay between chunks
        if (i < chunks.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
      
      res.end();
    } catch (error) {
      next(error);
    }
  },
};
