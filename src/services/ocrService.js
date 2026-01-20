import Tesseract from 'tesseract.js';
import { config } from '../config/config.js';

/**
 * OCR Service - Step 1: Extract text from images
 */
class OCRService {
    /**
     * Process text input (no OCR needed)
     * @param {string} text - Input text
     * @returns {Promise<Object>} - OCR result with raw_text and confidence
     */
    async processText(text) {
        return {
            raw_text: text.trim(),
            confidence: 1.0
        };
    }

    /**
     * Process image input using Tesseract OCR
     * @param {Buffer|string} image - Image buffer or path
     * @returns {Promise<Object>} - OCR result with raw_text and confidence
     */
    async processImage(image) {
        try {
            const result = await Tesseract.recognize(image, 'eng', {
                logger: info => {
                    if (info.status === 'recognizing text') {
                        console.log(`OCR Progress: ${Math.round(info.progress * 100)}%`);
                    }
                }
            });

            const rawText = result.data.text.trim();
            const confidence = result.data.confidence / 100; // Convert to 0-1 scale

            // Check if confidence meets minimum threshold
            if (confidence < config.thresholds.minOcrConfidence) {
                console.warn(`Low OCR confidence: ${confidence.toFixed(2)}`);
            }

            return {
                raw_text: rawText,
                confidence: parseFloat(confidence.toFixed(2))
            };
        } catch (error) {
            console.error('OCR Error:', error);
            throw new Error(`OCR processing failed: ${error.message}`);
        }
    }

    /**
     * Process input (auto-detect text or image)
     * @param {Object} input - Input object with type and data
     * @returns {Promise<Object>} - OCR result
     */
    async process(input) {
        if (input.type === 'text') {
            return this.processText(input.data);
        } else if (input.type === 'image') {
            return this.processImage(input.data);
        } else {
            throw new Error('Invalid input type. Must be "text" or "image"');
        }
    }
}

export default new OCRService();
