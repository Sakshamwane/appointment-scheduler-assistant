import { config } from '../config/config.js';

/**
 * Guardrail Service - Validate and check for ambiguities
 */
class GuardrailService {
    /**
     * Check if OCR confidence is acceptable
     * @param {number} confidence - OCR confidence score
     * @returns {Object} - Validation result
     */
    validateOCR(confidence) {
        if (confidence < config.thresholds.minOcrConfidence) {
            return {
                valid: false,
                status: 'needs_clarification',
                message: 'Low OCR confidence. Please provide clearer image or type the text manually.'
            };
        }
        return { valid: true };
    }

    /**
     * Check if entities are complete and confidence is acceptable
     * @param {Object} entities - Extracted entities
     * @param {number} confidence - Entity extraction confidence
     * @returns {Object} - Validation result
     */
    validateEntities(entities, confidence) {
        const missing = [];

        if (!entities.date_phrase) {
            missing.push('date');
        }
        if (!entities.time_phrase) {
            missing.push('time');
        }
        if (!entities.department) {
            missing.push('department');
        }

        if (missing.length > 0) {
            return {
                valid: false,
                status: 'needs_clarification',
                message: `Missing or ambiguous information: ${missing.join(', ')}. Please provide complete appointment details.`,
                missing_fields: missing
            };
        }

        if (confidence < config.thresholds.minEntityConfidence) {
            return {
                valid: false,
                status: 'needs_clarification',
                message: 'Unable to extract appointment details with sufficient confidence. Please rephrase your request.'
            };
        }

        return { valid: true };
    }

    /**
     * Check if normalized data is valid
     * @param {Object} normalized - Normalized data
     * @param {number} confidence - Normalization confidence
     * @returns {Object} - Validation result
     */
    validateNormalization(normalized, confidence) {
        const issues = [];

        if (!normalized.date) {
            issues.push('date could not be parsed');
        }
        if (!normalized.time) {
            issues.push('time could not be parsed');
        }
        if (!normalized.department) {
            issues.push('department is unclear');
        }

        if (issues.length > 0) {
            return {
                valid: false,
                status: 'needs_clarification',
                message: `Ambiguous date/time or department: ${issues.join(', ')}`
            };
        }

        if (confidence < config.thresholds.minNormalizationConfidence) {
            return {
                valid: false,
                status: 'needs_clarification',
                message: 'Date/time normalization confidence is low. Please provide more specific date and time.'
            };
        }

        // Check if date is in the past
        const appointmentDate = new Date(normalized.date + 'T' + normalized.time);
        const now = new Date();

        if (appointmentDate < now) {
            return {
                valid: false,
                status: 'needs_clarification',
                message: 'Appointment date/time is in the past. Please provide a future date and time.'
            };
        }

        return { valid: true };
    }

    /**
     * Validate entire pipeline
     * @param {Object} pipelineData - Data from all pipeline steps
     * @returns {Object} - Overall validation result
     */
    validatePipeline(pipelineData) {
        // Step 1: Validate OCR
        const ocrValidation = this.validateOCR(pipelineData.ocr.confidence);
        if (!ocrValidation.valid) {
            return ocrValidation;
        }

        // Step 2: Validate entities
        const entityValidation = this.validateEntities(
            pipelineData.entities.entities,
            pipelineData.entities.entities_confidence
        );
        if (!entityValidation.valid) {
            return entityValidation;
        }

        // Step 3: Validate normalization
        const normalizationValidation = this.validateNormalization(
            pipelineData.normalized.normalized,
            pipelineData.normalized.normalization_confidence
        );
        if (!normalizationValidation.valid) {
            return normalizationValidation;
        }

        return {
            valid: true,
            status: 'ok'
        };
    }
}

export default new GuardrailService();
