import OpenAI from 'openai';
import { config } from '../config/config.js';

/**
 * Entity Extraction Service - Step 2: Extract date, time, and department entities
 */
class EntityExtractionService {
    constructor() {
        if (!config.openaiApiKey) {
            console.warn('OpenAI API key not found. Entity extraction will use fallback method.');
            this.openai = null;
        } else {
            this.openai = new OpenAI({
                apiKey: config.openaiApiKey
            });
        }
    }

    /**
     * Extract entities using OpenAI
     * @param {string} text - Input text
     * @returns {Promise<Object>} - Extracted entities with confidence
     */
    async extractWithAI(text) {
        const prompt = `Extract appointment scheduling information from the following text.
Return a JSON object with these fields:
- date_phrase: the exact phrase referring to the date (e.g., "next Friday", "tomorrow", "Jan 25")
- time_phrase: the exact phrase referring to the time (e.g., "3pm", "15:00", "3 o'clock")
- department: the medical department or service (e.g., "dentist", "cardiology", "general checkup")

Text: "${text}"

Return ONLY valid JSON with these three fields. If any field is not found, use null.`;

        try {
            const response = await this.openai.chat.completions.create({
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'system',
                        content: 'You are an expert at extracting appointment scheduling information. Always respond with valid JSON only.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.3,
                max_tokens: 200
            });

            const content = response.choices[0].message.content.trim();

            // Remove markdown code blocks if present
            const jsonContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            const entities = JSON.parse(jsonContent);

            // Calculate confidence based on completeness
            let confidence = 0.85;
            if (!entities.date_phrase || !entities.time_phrase || !entities.department) {
                confidence = 0.65;
            }

            return {
                entities: {
                    date_phrase: entities.date_phrase || null,
                    time_phrase: entities.time_phrase || null,
                    department: entities.department || null
                },
                entities_confidence: confidence
            };
        } catch (error) {
            console.error('AI Entity Extraction Error:', error);
            // Fallback to rule-based extraction
            return this.extractWithRules(text);
        }
    }

    /**
     * Fallback rule-based entity extraction
     * @param {string} text - Input text
     * @returns {Object} - Extracted entities
     */
    extractWithRules(text) {
        const lowerText = text.toLowerCase();

        // Common departments
        const departments = {
            'dentist': 'Dentistry',
            'dental': 'Dentistry',
            'cardio': 'Cardiology',
            'heart': 'Cardiology',
            'ortho': 'Orthopedics',
            'bone': 'Orthopedics',
            'neuro': 'Neurology',
            'brain': 'Neurology',
            'general': 'General Medicine',
            'physician': 'General Medicine',
            'eye': 'Ophthalmology',
            'skin': 'Dermatology',
            'derma': 'Dermatology'
        };

        let department = null;
        for (const [key, value] of Object.entries(departments)) {
            if (lowerText.includes(key)) {
                department = key;
                break;
            }
        }

        // Extract time phrases
        const timePatterns = [
            /(\d{1,2}:\d{2}\s*(?:am|pm)?)/i,
            /(\d{1,2}\s*(?:am|pm))/i,
            /(\d{1,2}\s*o'?clock)/i
        ];

        let timePhrase = null;
        for (const pattern of timePatterns) {
            const match = text.match(pattern);
            if (match) {
                timePhrase = match[1];
                break;
            }
        }

        // Extract date phrases
        const datePatterns = [
            /(next\s+\w+day)/i,
            /(tomorrow)/i,
            /(today)/i,
            /(this\s+\w+day)/i,
            /(\w+day)/i,
            /(\d{1,2}(?:st|nd|rd|th)?\s+\w+)/i,
            /(\w+\s+\d{1,2}(?:st|nd|rd|th)?)/i
        ];

        let datePhrase = null;
        for (const pattern of datePatterns) {
            const match = text.match(pattern);
            if (match) {
                datePhrase = match[1];
                break;
            }
        }

        const confidence = (datePhrase && timePhrase && department) ? 0.75 : 0.55;

        return {
            entities: {
                date_phrase: datePhrase,
                time_phrase: timePhrase,
                department: department
            },
            entities_confidence: confidence
        };
    }

    /**
     * Extract entities from text
     * @param {string} text - Input text
     * @returns {Promise<Object>} - Extracted entities
     */
    async extract(text) {
        if (this.openai) {
            return this.extractWithAI(text);
        } else {
            return this.extractWithRules(text);
        }
    }
}

export default new EntityExtractionService();
