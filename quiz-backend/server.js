// server.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Import routes
const indexRoutes = require('./routes/index');
const quizRoutes = require('./routes/quizzes');
const resultRoutes = require('./routes/results');

// API Routes
app.use('/api', indexRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/results', resultRoutes);

// Ensure data directory exists
async function initializeDataFiles() {
    try {
        await fs.mkdir(path.join(__dirname, 'data'), { recursive: true });
        
        const defaultQuizzes = [
            {
                id: 1,
                title: "General Knowledge",
                description: "Test your general knowledge",
                category: "general",
                timeLimit: 5,
                passingScore: 60,
                questions: [
                    {
                        question: "What is the capital of France?",
                        options: ["London", "Berlin", "Paris", "Madrid"],
                        correctAnswer: 2,
                        hint: "City of Light"
                    },
                    {
                        question: "Which planet is known as the Red Planet?",
                        options: ["Venus", "Mars", "Jupiter", "Saturn"],
                        correctAnswer: 1,
                        hint: "Fourth planet from Sun"
                    }
                ],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        ];

        // Initialize quizzes.json if not exists
        try {
            await fs.access(path.join(__dirname, 'data', 'quizzes.json'));
        } catch {
            await fs.writeFile(
                path.join(__dirname, 'data', 'quizzes.json'),
                JSON.stringify(defaultQuizzes, null, 2)
            );
        }

        // Initialize results.json if not exists
        try {
            await fs.access(path.join(__dirname, 'data', 'results.json'));
        } catch {
            await fs.writeFile(
                path.join(__dirname, 'data', 'results.json'),
                JSON.stringify([], null, 2)
            );
        }

    } catch (error) {
        console.error('Error initializing data files:', error);
    }
}

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ success: false, error: 'Route not found' });
});

// Start server
async function startServer() {
    await initializeDataFiles();
    app.listen(PORT, () => {
        console.log(`🚀 QuizMaster Pro Backend Started on port ${PORT}`);
    });
}

startServer();
