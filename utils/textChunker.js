const MAX_CHUNK_SIZE = 2000;
const PERSONALIZED_PATTERNS = [
  /\[NAME\]/g,
  /\[DOB\]/g,
  /\[TOB\]/g,
  /\[COB\]/g,
  /\[SUN SIGN\]/g,
  /\[RISING SIGN\]/g,
  /\[MOON SIGN\]/g,
  /\[CONCERN\]/g,
];

const containsPersonalizedData = (text) => {
  return PERSONALIZED_PATTERNS.some(pattern => pattern.test(text));
};

const findPersonalizedDataBoundaries = (text) => {
  const boundaries = [];
  PERSONALIZED_PATTERNS.forEach(pattern => {
    const matches = [...text.matchAll(pattern)];
    matches.forEach(match => {
      boundaries.push({
        index: match.index,
        length: match[0].length,
        endIndex: match.index + match[0].length,
      });
    });
  });
  return boundaries.sort((a, b) => a.index - b.index);
};

const findBestSplitPoint = (text, startIndex, maxLength) => {
  const endIndex = Math.min(startIndex + maxLength, text.length);
  const chunk = text.substring(startIndex, endIndex);
  
  if (endIndex >= text.length) {
    return endIndex;
  }

  const personalizedBoundaries = findPersonalizedDataBoundaries(chunk);
  
  let bestSplit = endIndex;
  
  for (let i = endIndex - 1; i >= startIndex; i--) {
    const char = text[i];
    
    if (char === '\n') {
      const nextChar = text[i + 1];
      if (nextChar === '\n' || nextChar === undefined) {
        bestSplit = i + 1;
        break;
      }
      if (i - startIndex >= maxLength * 0.7) {
        bestSplit = i + 1;
        break;
      }
    }
    
    if (char === '.' || char === '!' || char === '?') {
      const nextChar = text[i + 1];
      if (nextChar === ' ' || nextChar === '\n' || nextChar === undefined) {
        const personalizedNearby = personalizedBoundaries.some(b => 
          Math.abs(b.endIndex - (i - startIndex)) < 50
        );
        
        if (!personalizedNearby) {
          if (i - startIndex >= maxLength * 0.7) {
            bestSplit = i + 1;
            break;
          }
        }
      }
    }
  }
  
  if (bestSplit === endIndex && containsPersonalizedData(chunk)) {
    for (let i = endIndex - 1; i >= startIndex; i--) {
      const char = text[i];
      if (char === ' ' && i - startIndex >= maxLength * 0.8) {
        bestSplit = i + 1;
        break;
      }
    }
  }
  
  if (bestSplit === endIndex) {
    for (let i = endIndex - 1; i >= startIndex; i--) {
      const char = text[i];
      if (char === ' ' && i - startIndex >= maxLength * 0.9) {
        bestSplit = i + 1;
        break;
      }
    }
  }
  
  return bestSplit;
};

export const chunkText = (text, maxChars = MAX_CHUNK_SIZE) => {
  if (!text || text.trim().length === 0) {
    return [];
  }

  const trimmedText = text.trim();
  
  if (trimmedText.length <= maxChars) {
    return [trimmedText];
  }

  const chunks = [];
  let currentIndex = 0;

  while (currentIndex < trimmedText.length) {
    const remainingLength = trimmedText.length - currentIndex;
    
    if (remainingLength <= maxChars) {
      chunks.push(trimmedText.substring(currentIndex).trim());
      break;
    }

    const splitPoint = findBestSplitPoint(trimmedText, currentIndex, maxChars);
    const chunk = trimmedText.substring(currentIndex, splitPoint).trim();
    
    if (chunk.length === 0) {
      chunks.push(trimmedText.substring(currentIndex, currentIndex + maxChars).trim());
      currentIndex += maxChars;
    } else {
      chunks.push(chunk);
      currentIndex = splitPoint;
      
      while (currentIndex < trimmedText.length && 
             (trimmedText[currentIndex] === ' ' || trimmedText[currentIndex] === '\n')) {
        currentIndex++;
      }
    }
  }

  return chunks.filter(chunk => chunk.length > 0);
};

export const validateChunks = (chunks, maxChars = MAX_CHUNK_SIZE) => {
  for (let i = 0; i < chunks.length; i++) {
    if (chunks[i].length > maxChars) {
      return {
        valid: false,
        index: i,
        length: chunks[i].length,
      };
    }
  }
  return { valid: true };
};
