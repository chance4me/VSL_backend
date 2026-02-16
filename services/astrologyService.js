import axios from 'axios';
import { astrologyConfig } from '../config/apiConfig.js';

const cache = new Map();
const imageCache = new Map();
const CACHE_TTL = 24 * 60 * 60 * 1000;
const IMAGE_CACHE_TTL = 7 * 24 * 60 * 60 * 1000;

const generateCacheKey = (birthData) => {
  const { day, month, year, hour, min, lat, lon, tzone } = birthData;
  return `astrology:${day}:${month}:${year}:${hour}:${min}:${lat}:${lon}:${tzone}`;
};

const getCachedData = (cacheKey) => {
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  cache.delete(cacheKey);
  return null;
};

const setCachedData = (cacheKey, data) => {
  cache.set(cacheKey, {
    data,
    timestamp: Date.now(),
  });
};

const extractSignName = (signNumber) => {
  const signs = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];
  return signs[signNumber - 1] || 'Unknown';
};

const extractPlanetData = (planets, planetName) => {
  const planet = planets.find(p => 
    p.name?.toLowerCase() === planetName.toLowerCase() ||
    p.full_name?.toLowerCase() === planetName.toLowerCase()
  );
  
  if (!planet) {
    return null;
  }
  
  const signNumber = planet.sign_num || planet.sign;
  const degree = planet.normDegree || planet.degree || 0;
  
  return {
    sign: extractSignName(signNumber),
    degree: parseFloat(degree.toFixed(2)),
  };
};

const extractAscendant = (houses) => {
  if (!houses || houses.length === 0) {
    return null;
  }
  
  const firstHouse = houses.find(h => h.num === 1) || houses[0];
  const signNumber = firstHouse.sign_num || firstHouse.sign;
  const degree = firstHouse.degree || 0;
  
  return {
    sign: extractSignName(signNumber),
    degree: parseFloat(degree.toFixed(2)),
  };
};

const hasApiCredentials = () => {
  return !!(astrologyConfig.userId && astrologyConfig.apiKey);
};

const generateCacheKeyForImage = (birthData) => {
  const { day, month, year, hour, min, lat, lon, tzone } = birthData;
  return `chart-image:${day}:${month}:${year}:${hour}:${min}:${lat}:${lon}:${tzone}`;
};

const getCachedImage = (cacheKey) => {
  const cached = imageCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < IMAGE_CACHE_TTL) {
    return cached.data;
  }
  imageCache.delete(cacheKey);
  return null;
};

const setCachedImage = (cacheKey, imageUrl) => {
  imageCache.set(cacheKey, {
    data: imageUrl,
    timestamp: Date.now(),
  });
};

const generateMockChartData = (birthData) => {
  const { day, month, year, hour, min } = birthData;
  
  const signs = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];
  
  const sunSignIndex = (month - 1) % 12;
  const risingSignIndex = ((hour + day) % 12);
  const moonSignIndex = ((day + month) % 12);
  
  const sunDegree = ((day * 12) % 30) + (Math.random() * 5);
  const risingDegree = ((hour * 15) % 30) + (Math.random() * 5);
  const moonDegree = ((min * 6) % 30) + (Math.random() * 5);
  
  return {
    sun: {
      sign: signs[sunSignIndex],
      degree: parseFloat(sunDegree.toFixed(2)),
    },
    rising: {
      sign: signs[risingSignIndex],
      degree: parseFloat(risingDegree.toFixed(2)),
    },
    moon: {
      sign: signs[moonSignIndex],
      degree: parseFloat(moonDegree.toFixed(2)),
    },
    chartImageUrl: null,
  };
};

const generateMockChartImageUrl = (birthData, sessionId) => {
  const { day, month, year, hour, min } = birthData;
  const hash = `${day}-${month}-${year}-${hour}-${min}`;
  if (sessionId) {
    return `https://example.com/chart/${sessionId}.png`;
  }
  return `https://example.com/chart/${hash}.png`;
};

export const astrologyService = {
  getChartData: async (birthData) => {
    const { day, month, year, hour, min, lat, lon, tzone } = birthData;
    
    const cacheKey = generateCacheKey(birthData);
    const cached = getCachedData(cacheKey);
    if (cached) {
      return cached;
    }
    
    if (!hasApiCredentials()) {
      const mockData = generateMockChartData(birthData);
      setCachedData(cacheKey, mockData);
      return mockData;
    }
    
    try {
      const requestBody = {
        day: parseInt(day),
        month: parseInt(month),
        year: parseInt(year),
        hour: parseInt(hour),
        min: parseInt(min),
        lat: parseFloat(lat),
        lon: parseFloat(lon),
        tzone: parseFloat(tzone),
        house_type: 'placidus',
      };
      
      let authHeader;
      try {
        authHeader = astrologyConfig.getAuthHeader();
      } catch (error) {
        const mockData = generateMockChartData(birthData);
        setCachedData(cacheKey, mockData);
        return mockData;
      }
      
      const response = await axios.post(
        `${astrologyConfig.baseUrl}/western_chart_data`,
        requestBody,
        {
          headers: {
            'Authorization': authHeader,
            'Content-Type': 'application/json',
            'Accept-Language': 'en',
          },
          timeout: 30000,
        }
      );
      
      const chartData = response.data;
      
      if (!chartData) {
        throw new Error('Invalid response from Astrology.com API');
      }
      
      const planets = chartData.planets || [];
      const houses = chartData.houses || [];
      
      const sun = extractPlanetData(planets, 'Sun') || {
        sign: 'Unknown',
        degree: 0,
      };
      
      const moon = extractPlanetData(planets, 'Moon') || {
        sign: 'Unknown',
        degree: 0,
      };
      
      const rising = extractAscendant(houses) || {
        sign: 'Unknown',
        degree: 0,
      };
      
      const result = {
        sun,
        rising,
        moon,
        chartImageUrl: null,
      };
      
      setCachedData(cacheKey, result);
      
      return result;
    } catch (error) {
      if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.message || error.response.data?.error || 'Astrology API error';
        
        if (status === 401) {
          throw new Error('Invalid Astrology.com API credentials');
        } else if (status === 400) {
          throw new Error(`Invalid birth data: ${message}`);
        } else if (status === 429) {
          throw new Error('Astrology.com API rate limit exceeded');
        } else if (status >= 500) {
          throw new Error('Astrology.com API server error');
        } else {
          throw new Error(`Astrology.com API error: ${message}`);
        }
      } else if (error.request) {
        throw new Error('No response from Astrology.com API. Please check your connection.');
      } else if (error.code === 'ECONNABORTED') {
        throw new Error('Astrology.com API request timeout');
      } else {
        throw new Error(`Failed to calculate chart: ${error.message}`);
      }
    }
  },

  getChartImage: async (birthData, sessionId = null) => {
    const imageCacheKey = generateCacheKeyForImage(birthData);
    const cachedImage = getCachedImage(imageCacheKey);
    if (cachedImage) {
      return cachedImage;
    }
    if (!hasApiCredentials()) {
      const mockImageUrl = generateMockChartImageUrl(birthData, sessionId);
      setCachedImage(imageCacheKey, mockImageUrl);
      return mockImageUrl;
    }

    try {
      const requestBody = {
        day: parseInt(birthData.day),
        month: parseInt(birthData.month),
        year: parseInt(birthData.year),
        hour: parseInt(birthData.hour),
        min: parseInt(birthData.min),
        lat: parseFloat(birthData.lat),
        lon: parseFloat(birthData.lon),
        tzone: parseFloat(birthData.tzone),
        house_type: 'placidus',
      };

      let authHeader;
      try {
        authHeader = astrologyConfig.getAuthHeader();
      } catch (error) {
        const mockImageUrl = generateMockChartImageUrl(birthData, sessionId);
        setCachedImage(imageCacheKey, mockImageUrl);
        return mockImageUrl;
      }

      const response = await axios.post(
        `${astrologyConfig.baseUrl}/natal_wheel_chart`,
        requestBody,
        {
          headers: {
            'Authorization': authHeader,
            'Content-Type': 'application/json',
            'Accept-Language': 'en',
          },
          responseType: 'arraybuffer',
          timeout: 30000,
        }
      );

      if (!response.data) {
        throw new Error('Invalid response from Astrology.com API');
      }

      const imageBuffer = Buffer.from(response.data);
      const base64Image = imageBuffer.toString('base64');
      const imageDataUrl = `data:image/png;base64,${base64Image}`;

      setCachedImage(imageCacheKey, imageDataUrl);
      return imageDataUrl;
    } catch (error) {
      if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.message || error.response.data?.error || 'Astrology API error';

        if (status === 401) {
          const mockImageUrl = generateMockChartImageUrl(birthData, sessionId);
          setCachedImage(imageCacheKey, mockImageUrl);
          return mockImageUrl;
        } else if (status === 400) {
          throw new Error(`Invalid birth data: ${message}`);
        } else if (status === 429) {
          throw new Error('Astrology.com API rate limit exceeded');
        } else if (status >= 500) {
          throw new Error('Astrology.com API server error');
        } else {
          throw new Error(`Astrology.com API error: ${message}`);
        }
      } else if (error.request) {
        const mockImageUrl = generateMockChartImageUrl(birthData, sessionId);
        setCachedImage(imageCacheKey, mockImageUrl);
        return mockImageUrl;
      } else if (error.code === 'ECONNABORTED') {
        throw new Error('Astrology.com API request timeout');
      } else {
        throw new Error(`Failed to get chart image: ${error.message}`);
      }
    }
  },
};
