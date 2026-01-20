import express from 'express';
import cors from 'cors';
import { config } from './config/config.js';
import appointmentRoutes from './routes/appointmentRoutes.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Routes
app.use('/api/appointment', appointmentRoutes);

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        service: 'AI-Powered Appointment Scheduler Assistant',
        version: '1.0.0',
        description: 'OCR -> Entity Extraction -> Normalization pipeline for appointment scheduling',
        endpoints: {
            health: 'GET /api/appointment/health',
            processText: 'POST /api/appointment/process',
            processImage: 'POST /api/appointment/process-image',
            step1: 'POST /api/appointment/step1',
            step2: 'POST /api/appointment/step2',
            step3: 'POST /api/appointment/step3'
        },
        documentation: 'See README.md for detailed API usage'
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        error: err.message || 'Internal server error',
        status: err.status || 500
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: 'Not found',
        path: req.path
    });
});

// Start server
const PORT = config.port;
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║   AI-Powered Appointment Scheduler Assistant              ║
║   Server running on http://localhost:${PORT}                  ║
╚════════════════════════════════════════════════════════════╝

Available Endpoints:
  - GET  /                              - Service info
  - GET  /api/appointment/health        - Health check
  - POST /api/appointment/process       - Process text appointment
  - POST /api/appointment/process-image - Process image appointment
  - POST /api/appointment/step1         - Test OCR step
  - POST /api/appointment/step2         - Test entity extraction
  - POST /api/appointment/step3         - Test normalization

Timezone: ${config.defaultTimezone}
OpenAI: ${config.openaiApiKey ? '✓ Configured' : '✗ Not configured (using fallback)'}
  `);
});

export default app;
