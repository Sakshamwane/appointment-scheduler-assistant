import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  openaiApiKey: process.env.OPENAI_API_KEY,
  geminiApiKey: process.env.GEMINI_API_KEY,
  defaultTimezone: process.env.DEFAULT_TIMEZONE || 'Asia/Kolkata',
  thresholds: {
    minOcrConfidence: parseFloat(process.env.MIN_OCR_CONFIDENCE) || 0.6,
    minEntityConfidence: parseFloat(process.env.MIN_ENTITY_CONFIDENCE) || 0.7,
    minNormalizationConfidence: parseFloat(process.env.MIN_NORMALIZATION_CONFIDENCE) || 0.7
  }
};

export default config;
