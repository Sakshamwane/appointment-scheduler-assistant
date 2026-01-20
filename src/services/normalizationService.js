import moment from 'moment-timezone';
import * as chrono from 'chrono-node';
import OpenAI from 'openai';
import { config } from '../config/config.js';

/**
 * Normalization Service - Step 3: Convert to ISO format with timezone
 */
class NormalizationService {
    constructor() {
        this.timezone = config.defaultTimezone;

        if (config.openaiApiKey) {
            this.openai = new OpenAI({
                apiKey: config.openaiApiKey
            });
        } else {
            this.openai = null;
        }
    }

    /**
     * Normalize date phrase to ISO date
     * @param {string} datePhrase - Date phrase (e.g., "next Friday")
     * @param {string} referenceDate - Reference date for relative dates
     * @returns {Object} - Normalized date and confidence
     */
    normalizeDate(datePhrase, referenceDate = null) {
        if (!datePhrase) {
            return { date: null, confidence: 0 };
        }

        try {
            // Use current time in Asia/Kolkata as reference
            const refDate = referenceDate
                ? moment.tz(referenceDate, this.timezone).toDate()
                : moment.tz(this.timezone).toDate();

            // Parse using chrono-node
            const parsed = chrono.parseDate(datePhrase, refDate);

            if (parsed) {
                const normalizedDate = moment.tz(parsed, this.timezone).format('YYYY-MM-DD');
                return {
                    date: normalizedDate,
                    confidence: 0.90
                };
            }

            return { date: null, confidence: 0 };
        } catch (error) {
            console.error('Date normalization error:', error);
            return { date: null, confidence: 0 };
        }
    }

    /**
     * Normalize time phrase to 24-hour format
     * @param {string} timePhrase - Time phrase (e.g., "3pm", "15:00")
     * @returns {Object} - Normalized time and confidence
     */
    normalizeTime(timePhrase) {
        if (!timePhrase) {
            return { time: null, confidence: 0 };
        }

        try {
            const lowerTime = timePhrase.toLowerCase().trim();

            // Pattern 1: 3pm, 3 pm, 3PM
            const ampmPattern = /(\d{1,2})\s*(am|pm)/i;
            const ampmMatch = lowerTime.match(ampmPattern);

            if (ampmMatch) {
                let hour = parseInt(ampmMatch[1]);
                const period = ampmMatch[2].toLowerCase();

                if (period === 'pm' && hour !== 12) {
                    hour += 12;
                } else if (period === 'am' && hour === 12) {
                    hour = 0;
                }

                return {
                    time: `${hour.toString().padStart(2, '0')}:00`,
                    confidence: 0.95
                };
            }

            // Pattern 2: 15:00, 3:30
            const timePattern = /(\d{1,2}):(\d{2})/;
            const timeMatch = lowerTime.match(timePattern);

            if (timeMatch) {
                const hour = parseInt(timeMatch[1]);
                const minute = parseInt(timeMatch[2]);

                if (hour >= 0 && hour < 24 && minute >= 0 && minute < 60) {
                    return {
                        time: `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`,
                        confidence: 0.95
                    };
                }
            }

            // Pattern 3: Just number (assume PM for 1-11, 24-hour for 12+)
            const numberPattern = /^(\d{1,2})$/;
            const numberMatch = lowerTime.match(numberPattern);

            if (numberMatch) {
                let hour = parseInt(numberMatch[1]);

                // Assume PM for typical appointment hours
                if (hour >= 1 && hour <= 11) {
                    hour += 12;
                }

                return {
                    time: `${hour.toString().padStart(2, '0')}:00`,
                    confidence: 0.75
                };
            }

            return { time: null, confidence: 0 };
        } catch (error) {
            console.error('Time normalization error:', error);
            return { time: null, confidence: 0 };
        }
    }

    /**
     * Normalize department name
     * @param {string} department - Department phrase
     * @returns {string} - Normalized department name
     */
    normalizeDepartment(department) {
        if (!department) {
            return null;
        }

        const departmentMap = {
            'dentist': 'Dentistry',
            'dental': 'Dentistry',
            'teeth': 'Dentistry',
            'cardio': 'Cardiology',
            'cardiologist': 'Cardiology',
            'heart': 'Cardiology',
            'ortho': 'Orthopedics',
            'orthopedic': 'Orthopedics',
            'bone': 'Orthopedics',
            'neuro': 'Neurology',
            'neurologist': 'Neurology',
            'brain': 'Neurology',
            'general': 'General Medicine',
            'physician': 'General Medicine',
            'gp': 'General Medicine',
            'eye': 'Ophthalmology',
            'ophthalmologist': 'Ophthalmology',
            'vision': 'Ophthalmology',
            'skin': 'Dermatology',
            'derma': 'Dermatology',
            'dermatologist': 'Dermatology',
            'pediatric': 'Pediatrics',
            'pediatrician': 'Pediatrics',
            'child': 'Pediatrics',
            'gynec': 'Gynecology',
            'gynecologist': 'Gynecology',
            'ent': 'ENT',
            'ear': 'ENT',
            'nose': 'ENT',
            'throat': 'ENT'
        };

        const lowerDept = department.toLowerCase().trim();

        for (const [key, value] of Object.entries(departmentMap)) {
            if (lowerDept.includes(key)) {
                return value;
            }
        }

        // Capitalize first letter if no match found
        return department.charAt(0).toUpperCase() + department.slice(1);
    }

    /**
     * Normalize all entities
     * @param {Object} entities - Extracted entities
     * @param {string} referenceDate - Optional reference date
     * @returns {Promise<Object>} - Normalized data with confidence
     */
    async normalize(entities, referenceDate = null) {
        const dateResult = this.normalizeDate(entities.date_phrase, referenceDate);
        const timeResult = this.normalizeTime(entities.time_phrase);
        const department = this.normalizeDepartment(entities.department);

        // Calculate overall confidence
        const confidences = [dateResult.confidence, timeResult.confidence];
        const avgConfidence = confidences.reduce((a, b) => a + b, 0) / confidences.length;

        return {
            normalized: {
                date: dateResult.date,
                time: timeResult.time,
                tz: this.timezone,
                department: department
            },
            normalization_confidence: parseFloat(avgConfidence.toFixed(2))
        };
    }
}

export default new NormalizationService();
