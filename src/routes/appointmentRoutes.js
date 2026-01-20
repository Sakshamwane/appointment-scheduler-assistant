import express from 'express';
import multer from 'multer';
import appointmentService from '../services/appointmentService.js';
import fs from 'fs';
import path from 'path';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = './uploads';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only images are allowed.'));
        }
    },
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    }
});

/**
 * POST /api/appointment/process
 * Process appointment from text input
 */
router.post('/process', async (req, res) => {
    try {
        const { text } = req.body;

        if (!text) {
            return res.status(400).json({
                error: 'Missing required field: text'
            });
        }

        const result = await appointmentService.processAppointment({
            type: 'text',
            data: text
        });

        res.json(result);
    } catch (error) {
        console.error('Error processing appointment:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
});

/**
 * POST /api/appointment/process-image
 * Process appointment from image input
 */
router.post('/process-image', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                error: 'Missing required field: image'
            });
        }

        const result = await appointmentService.processAppointment({
            type: 'image',
            data: req.file.path
        });

        // Clean up uploaded file
        fs.unlinkSync(req.file.path);

        res.json(result);
    } catch (error) {
        console.error('Error processing image:', error);

        // Clean up file if it exists
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
});

/**
 * POST /api/appointment/step1
 * Test Step 1: OCR/Text Extraction only
 */
router.post('/step1', upload.single('image'), async (req, res) => {
    try {
        let result;

        if (req.file) {
            result = await appointmentService.processStep1({
                type: 'image',
                data: req.file.path
            });
            fs.unlinkSync(req.file.path);
        } else if (req.body.text) {
            result = await appointmentService.processStep1({
                type: 'text',
                data: req.body.text
            });
        } else {
            return res.status(400).json({
                error: 'Missing required field: text or image'
            });
        }

        res.json(result);
    } catch (error) {
        console.error('Error in step 1:', error);
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
});

/**
 * POST /api/appointment/step2
 * Test Step 2: Entity Extraction only
 */
router.post('/step2', async (req, res) => {
    try {
        const { text } = req.body;

        if (!text) {
            return res.status(400).json({
                error: 'Missing required field: text'
            });
        }

        const result = await appointmentService.processStep2(text);
        res.json(result);
    } catch (error) {
        console.error('Error in step 2:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
});

/**
 * POST /api/appointment/step3
 * Test Step 3: Normalization only
 */
router.post('/step3', async (req, res) => {
    try {
        const { entities } = req.body;

        if (!entities) {
            return res.status(400).json({
                error: 'Missing required field: entities (object with date_phrase, time_phrase, department)'
            });
        }

        const result = await appointmentService.processStep3(entities);
        res.json(result);
    } catch (error) {
        console.error('Error in step 3:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
});

/**
 * GET /api/appointment/health
 * Health check endpoint
 */
router.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'Appointment Scheduler Assistant',
        timestamp: new Date().toISOString()
    });
});

export default router;
