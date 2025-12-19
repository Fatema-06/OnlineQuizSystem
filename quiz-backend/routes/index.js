const express = require('express');
const quizRoutes = require('./quizzes');
const resultRoutes = require('./results');

const router = express.Router();

// API Documentation
router.get('/', (req, res) => {
    res.json({
        message: 'QuizMaster Pro API',
        version: '1.0.0',
        endpoints: {
            quizzes: {
                'GET /api/quizzes': 'Get all quizzes',
                'GET /api/quizzes/:id': 'Get single quiz',
                'POST /api/quizzes': 'Create new quiz',
                'PUT /api/quizzes/:id': 'Update quiz',
                'DELETE /api/quizzes/:id': 'Delete quiz'
            },
            results: {
                'GET /api/results': 'Get all results',
                'GET /api/results/:id': 'Get single result',
                'POST /api/results': 'Submit result',
                'GET /api/results/stats/summary': 'Get all statistics',
                'GET /api/results/stats/quiz/:quizId': 'Get quiz statistics',
                'GET /api/results/stats/daily': 'Get daily statistics',
                'DELETE /api/results/:id': 'Delete result'
            }
        }
    });
});

// Health check
router.get('/health', (req, res) => {
    res.json({ 
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

module.exports = router;