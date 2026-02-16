import axios from 'axios';
import { inworldConfig } from '../config/apiConfig.js';
import { chunkText } from '../utils/textChunker.js';

const ttsCache = new Map();
const TTS_CACHE_TTL = 30 * 24 * 60 * 60 * 1000;

const generateCacheKey = (text, voiceId) => {
  return `tts:${text.substring(0, 100)}:${voiceId}`;
};

const getCachedTTS = (cacheKey) => {
  const cached = ttsCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < TTS_CACHE_TTL) {
    return cached.data;
  }
  ttsCache.delete(cacheKey);
  return null;
};

const setCachedTTS = (cacheKey, data) => {
  ttsCache.set(cacheKey, {
    data,
    timestamp: Date.now(),
  });
};

const hasApiCredentials = () => {
  return !!inworldConfig.apiKey;
};

const parseInworldResponse = (responseData, text) => {
  if (!responseData || !responseData.audioContent) {
    throw new Error('Invalid response from Inworld API');
  }

  const audioContent = responseData.audioContent;
  const audioDataUrl = `data:audio/mp3;base64,${audioContent}`;

  const timestampInfo = responseData.timestampInfo;
  let subtitles = [];
  let estimatedDuration = text.length / 10;

  if (timestampInfo?.wordAlignment) {
    const wordAlignment = timestampInfo.wordAlignment;
    const words = wordAlignment.words || [];
    const wordStartTimes = wordAlignment.wordStartTimeSeconds || [];
    const wordEndTimes = wordAlignment.wordEndTimeSeconds || [];

    if (words.length > 0 && wordStartTimes.length > 0 && wordEndTimes.length > 0) {
      const wordSubtitles = words.map((word, index) => ({
        text: word,
        startTime: wordStartTimes[index] || 0,
        endTime: wordEndTimes[index] || 0,
      }));

      subtitles = [{
        id: '1',
        text: words.join(' '),
        startTime: wordStartTimes[0] || 0,
        endTime: wordEndTimes[wordEndTimes.length - 1] || estimatedDuration,
        words: wordSubtitles,
      }];

      estimatedDuration = wordEndTimes[wordEndTimes.length - 1] || estimatedDuration;
    }
  }

  if (subtitles.length === 0) {
    subtitles = [{
      id: '1',
      text: text.substring(0, Math.min(100, text.length)),
      startTime: 0.0,
      endTime: estimatedDuration,
    }];
  }

  return {
    audioUrl: audioDataUrl,
    subtitles,
    duration: estimatedDuration,
  };
};

const generateMockTTS = (text, voiceId) => {
  const words = text.split(' ');
  const wordCount = words.length;
  const estimatedDuration = wordCount * 0.5;
  
  const subtitles = [
    {
      id: '1',
      text: text.substring(0, Math.min(100, text.length)),
      startTime: 0.0,
      endTime: estimatedDuration,
      words: words.slice(0, Math.min(20, words.length)).map((word, index) => ({
        text: word,
        startTime: (index * estimatedDuration) / Math.min(20, words.length),
        endTime: ((index + 1) * estimatedDuration) / Math.min(20, words.length),
      })),
    },
  ];
  
  return {
    audioUrl: `https://example.com/audio/mock_${Date.now()}.mp3`,
    subtitles,
    duration: estimatedDuration,
    voiceId,
  };
};

export const inworldService = {
  generateTTS: async (text, voiceId = 'Hades') => {
    if (!text || text.trim().length === 0) {
      throw new Error('Text is required');
    }

    const chunks = chunkText(text, 2000);
    if (chunks.length === 0) {
      throw new Error('Text is required');
    }

    if (chunks.length === 1) {
      const cacheKey = generateCacheKey(text, voiceId);
      const cached = getCachedTTS(cacheKey);
      if (cached) {
        return cached;
      }
      if (!hasApiCredentials()) {
        const mockData = generateMockTTS(text, voiceId);
        setCachedTTS(cacheKey, mockData);
        return mockData;
      }

      try {
        let authHeader;
        
        try {
          authHeader = inworldConfig.getAuthHeader();
        } catch (error) {
          const mockData = generateMockTTS(text, voiceId);
          setCachedTTS(cacheKey, mockData);
          return mockData;
        }
        
        const options = {
          method: "POST",
          headers: {
            Authorization: authHeader,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: text.trim(),
            voice_id: voiceId,
            model_id: "inworld-tts-1.5-mini",
            timestamp_type: "WORD",
            audio_config: {
              audio_encoding: "MP3"
            },
          }),
        };
      
        const response = await fetch(
          `${inworldConfig.baseUrl}/tts/v1/voice`,
          options
        );

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw {
            response: {
              status: response.status,
              data: errorData,
            },
          };
        }

        const responseData = await response.json();
        const parsed = parseInworldResponse(responseData, text);
        const result = {
          audioUrl: parsed.audioUrl,
          subtitles: parsed.subtitles,
          duration: parsed.duration,
          voiceId,
        };

        setCachedTTS(cacheKey, result);
        return result;
      } catch (error) {
        if (error.response) {
          const status = error.response.status;
          const message = error.response.data?.message || error.response.data?.error || 'Inworld API error';

          if (status === 401) {
            const mockData = generateMockTTS(text, voiceId);
            setCachedTTS(cacheKey, mockData);
            return mockData;
          } else if (status === 400) {
            throw new Error(`Invalid request: ${message}`);
          } else if (status === 429) {
            throw new Error('Inworld API rate limit exceeded');
          } else if (status >= 500) {
            throw new Error('Inworld API server error');
          } else {
            throw new Error(`Inworld API error: ${message}`);
          }
        } else if (error.request) {
          const mockData = generateMockTTS(text, voiceId);
          setCachedTTS(cacheKey, mockData);
          return mockData;
        } else if (error.code === 'ECONNABORTED') {
          throw new Error('Inworld API request timeout');
        } else {
          throw new Error(`Failed to generate TTS: ${error.message}`);
        }
      }
    } else {
      const cacheKey = generateCacheKey(text, voiceId);
      const cached = getCachedTTS(cacheKey);
      if (cached) {
        return cached;
      }

      if (!hasApiCredentials()) {
        const allSubtitles = [];
        let currentTime = 0;
        
        chunks.forEach((chunk, index) => {
          const words = chunk.split(' ');
          const estimatedDuration = words.length * 0.5;
          
          allSubtitles.push({
            id: `${index + 1}`,
            text: chunk.substring(0, Math.min(100, chunk.length)),
            startTime: currentTime,
            endTime: currentTime + estimatedDuration,
            words: words.slice(0, Math.min(20, words.length)).map((word, wordIndex) => ({
              text: word,
              startTime: currentTime + (wordIndex * estimatedDuration) / Math.min(20, words.length),
              endTime: currentTime + ((wordIndex + 1) * estimatedDuration) / Math.min(20, words.length),
            })),
          });
          
          currentTime += estimatedDuration;
        });
        
        const mockData = {
          audioUrl: `https://example.com/audio/mock_chunked_${Date.now()}.mp3`,
          subtitles: allSubtitles,
          duration: currentTime,
          voiceId,
          chunks: chunks.length,
        };
        
        setCachedTTS(cacheKey, mockData);
        return mockData;
      }

      try {
        let authHeader;
        try {
          authHeader = inworldConfig.getAuthHeader();
        } catch (error) {
          const allSubtitles = [];
          let currentTime = 0;
          
          chunks.forEach((chunk, index) => {
            const words = chunk.split(' ');
            const estimatedDuration = words.length * 0.5;
            
            allSubtitles.push({
              id: `${index + 1}`,
              text: chunk.substring(0, Math.min(100, chunk.length)),
              startTime: currentTime,
              endTime: currentTime + estimatedDuration,
            });
            
            currentTime += estimatedDuration;
          });
          
          const mockData = {
            audioUrl: `https://example.com/audio/mock_chunked_${Date.now()}.mp3`,
            subtitles: allSubtitles,
            duration: currentTime,
            voiceId,
            chunks: chunks.length,
          };
          
          setCachedTTS(cacheKey, mockData);
          return mockData;
        }

        const audioChunks = [];
        const allSubtitles = [];
        let currentTime = 0;

        for (let i = 0; i < chunks.length; i++) {
          const chunk = chunks[i];
          
          const chunkOptions = {
            method: "POST",
            headers: {
              Authorization: authHeader,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              text: chunk.trim(),
              voice_id: voiceId,
              model_id: "inworld-tts-1.5-mini",
              timestamp_type: "WORD",
              audio_config: {
                audio_encoding: "MP3"
              },
            }),
          };

          const chunkResponse = await fetch(
            `${inworldConfig.baseUrl}/tts/v1/voice`,
            chunkOptions
          );

          if (!chunkResponse.ok) {
            const errorData = await chunkResponse.json().catch(() => ({}));
            throw {
              response: {
                status: chunkResponse.status,
                data: errorData,
              },
            };
          }

          const chunkResponseData = await chunkResponse.json();
          const chunkParsed = parseInworldResponse(chunkResponseData, chunk);
          
          const base64Audio = chunkParsed.audioUrl.split(',')[1];
          const audioBuffer = Buffer.from(base64Audio, 'base64');
          audioChunks.push(audioBuffer);

          chunkParsed.subtitles.forEach(subtitle => {
            allSubtitles.push({
              ...subtitle,
              id: `${i + 1}_${subtitle.id}`,
              startTime: subtitle.startTime + currentTime,
              endTime: subtitle.endTime + currentTime,
              words: subtitle.words?.map(word => ({
                ...word,
                startTime: word.startTime + currentTime,
                endTime: word.endTime + currentTime,
              })),
            });
          });

          currentTime += chunkParsed.duration;
        }

        const combinedAudio = Buffer.concat(audioChunks);
        const base64Audio = combinedAudio.toString('base64');
        const audioDataUrl = `data:audio/mp3;base64,${base64Audio}`;

        const result = {
          audioUrl: audioDataUrl,
          subtitles: allSubtitles,
          duration: currentTime,
          voiceId,
          chunks: chunks.length,
        };

        setCachedTTS(cacheKey, result);
        return result;
      } catch (error) {
        if (error.response) {
          const status = error.response.status;
          const message = error.response.data?.message || error.response.data?.error || 'Inworld API error';

          if (status === 401) {
            const allSubtitles = [];
            let currentTime = 0;
            
            chunks.forEach((chunk, index) => {
              const words = chunk.split(' ');
              const estimatedDuration = words.length * 0.5;
              
              allSubtitles.push({
                id: `${index + 1}`,
                text: chunk.substring(0, Math.min(100, chunk.length)),
                startTime: currentTime,
                endTime: currentTime + estimatedDuration,
              });
              
              currentTime += estimatedDuration;
            });
            
            const mockData = {
              audioUrl: `https://example.com/audio/mock_chunked_${Date.now()}.mp3`,
              subtitles: allSubtitles,
              duration: currentTime,
              voiceId,
              chunks: chunks.length,
            };
            
            setCachedTTS(cacheKey, mockData);
            return mockData;
          } else if (status === 400) {
            throw new Error(`Invalid request: ${message}`);
          } else if (status === 429) {
            throw new Error('Inworld API rate limit exceeded');
          } else if (status >= 500) {
            throw new Error('Inworld API server error');
          } else {
            throw new Error(`Inworld API error: ${message}`);
          }
        } else if (error.request) {
          const allSubtitles = [];
          let currentTime = 0;
          
          chunks.forEach((chunk, index) => {
            const words = chunk.split(' ');
            const estimatedDuration = words.length * 0.5;
            
            allSubtitles.push({
              id: `${index + 1}`,
              text: chunk.substring(0, Math.min(100, chunk.length)),
              startTime: currentTime,
              endTime: currentTime + estimatedDuration,
            });
            
            currentTime += estimatedDuration;
          });
          
          const mockData = {
            audioUrl: `https://example.com/audio/mock_chunked_${Date.now()}.mp3`,
            subtitles: allSubtitles,
            duration: currentTime,
            voiceId,
            chunks: chunks.length,
          };
          
          setCachedTTS(cacheKey, mockData);
          return mockData;
        } else if (error.code === 'ECONNABORTED') {
          throw new Error('Inworld API request timeout');
        } else {
          throw new Error(`Failed to generate TTS: ${error.message}`);
        }
      }
    }
  },

  generateTTSChunk: async (chunkText, voiceId = 'Hades', chunkIndex = 0) => {
    if (!chunkText || chunkText.trim().length === 0) {
      throw new Error('Chunk text is required');
    }

    if (chunkText.length > 2000) {
      throw new Error('Chunk text must be 2000 characters or less');
    }

    const cacheKey = generateCacheKey(chunkText, voiceId);
    const cached = getCachedTTS(cacheKey);
    if (cached) {
      return {
        ...cached,
        chunkIndex,
      };
    }

    
    if (!hasApiCredentials()) {
      const mockData = generateMockTTS(chunkText, voiceId);
      setCachedTTS(cacheKey, mockData);
      return {
        ...mockData,
        chunkIndex,
      };
    }

    try {
      let authHeader;
      try {
        authHeader = inworldConfig.getAuthHeader();
      } catch (error) {
        const mockData = generateMockTTS(chunkText, voiceId);
        setCachedTTS(cacheKey, mockData);
        return {
          ...mockData,
          chunkIndex,
        };
      }
      const options = {
        method: "POST",
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: chunkText.trim(),
          voice_id: voiceId,
          model_id: "inworld-tts-1.5-mini",
          timestamp_type: "WORD",
          audio_config: {
            audio_encoding: "MP3"
          },
        }),
      };

      const response = await fetch(
        `${inworldConfig.baseUrl}/tts/v1/voice`,
        options
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw {
          response: {
            status: response.status,
            data: errorData,
          },
        };
      }

      const responseData = await response.json();
      const parsed = parseInworldResponse(responseData, chunkText);

      const result = {
        audioUrl: parsed.audioUrl,
        subtitles: parsed.subtitles,
        duration: parsed.duration,
        voiceId,
        chunkIndex,
      };

      setCachedTTS(cacheKey, result);
      return result;
    } catch (error) {
      if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.message || error.response.data?.error || 'Inworld API error';

        if (status === 401) {
          const mockData = generateMockTTS(chunkText, voiceId);
          setCachedTTS(cacheKey, mockData);
          return {
            ...mockData,
            chunkIndex,
          };
        } else if (status === 400) {
          throw new Error(`Invalid request: ${message}`);
        } else if (status === 429) {
          throw new Error('Inworld API rate limit exceeded');
        } else if (status >= 500) {
          throw new Error('Inworld API server error');
        } else {
          throw new Error(`Inworld API error: ${message}`);
        }
      } else if (error.request) {
        const mockData = generateMockTTS(chunkText, voiceId);
        setCachedTTS(cacheKey, mockData);
        return {
          ...mockData,
          chunkIndex,
        };
      } else if (error.code === 'ECONNABORTED') {
        throw new Error('Inworld API request timeout');
      } else {
        throw new Error(`Failed to generate TTS chunk: ${error.message}`);
      }
    }
  },
};
