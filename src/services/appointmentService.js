import ocrService from './ocrService.js';
import entityExtractionService from './entityExtractionService.js';
import normalizationService from './normalizationService.js';
import guardrailService from './guardrailService.js';

/**
 * Appointment Service - Orchestrates the entire pipeline
 */
class AppointmentService {
    /**
     * Process appointment request through complete pipeline
     * @param {Object} input - Input with type ('text' or 'image') and data
     * @returns {Promise<Object>} - Complete pipeline result
     */
    async processAppointment(input) {
        const result = {
            step1_ocr: null,
            step2_entities: null,
            step3_normalized: null,
            step4_appointment: null,
            guardrail: null
        };

        try {
            // Step 1: OCR / Text Extraction
            console.log('Step 1: OCR/Text Extraction...');
            result.step1_ocr = await ocrService.process(input);
            console.log('OCR Result:', result.step1_ocr);

            // Guardrail check after OCR
            const ocrValidation = guardrailService.validateOCR(result.step1_ocr.confidence);
            if (!ocrValidation.valid) {
                result.guardrail = ocrValidation;
                return result;
            }

            // Step 2: Entity Extraction
            console.log('Step 2: Entity Extraction...');
            result.step2_entities = await entityExtractionService.extract(result.step1_ocr.raw_text);
            console.log('Entities:', result.step2_entities);

            // Guardrail check after entity extraction
            const entityValidation = guardrailService.validateEntities(
                result.step2_entities.entities,
                result.step2_entities.entities_confidence
            );
            if (!entityValidation.valid) {
                result.guardrail = entityValidation;
                return result;
            }

            // Step 3: Normalization
            console.log('Step 3: Normalization...');
            result.step3_normalized = await normalizationService.normalize(
                result.step2_entities.entities
            );
            console.log('Normalized:', result.step3_normalized);

            // Guardrail check after normalization
            const normalizationValidation = guardrailService.validateNormalization(
                result.step3_normalized.normalized,
                result.step3_normalized.normalization_confidence
            );
            if (!normalizationValidation.valid) {
                result.guardrail = normalizationValidation;
                return result;
            }

            // Step 4: Final Appointment JSON
            console.log('Step 4: Creating final appointment...');
            result.step4_appointment = {
                appointment: {
                    department: result.step3_normalized.normalized.department,
                    date: result.step3_normalized.normalized.date,
                    time: result.step3_normalized.normalized.time,
                    tz: result.step3_normalized.normalized.tz
                },
                status: 'ok'
            };

            result.guardrail = { status: 'ok' };

            return result;

        } catch (error) {
            console.error('Pipeline Error:', error);
            result.guardrail = {
                status: 'error',
                message: `Processing failed: ${error.message}`
            };
            return result;
        }
    }

    /**
     * Process individual steps for testing
     */
    async processStep1(input) {
        return ocrService.process(input);
    }

    async processStep2(text) {
        return entityExtractionService.extract(text);
    }

    async processStep3(entities) {
        return normalizationService.normalize(entities);
    }

    async processStep4(normalized) {
        return {
            appointment: {
                department: normalized.department,
                date: normalized.date,
                time: normalized.time,
                tz: normalized.tz
            },
            status: 'ok'
        };
    }
}

export default new AppointmentService();
