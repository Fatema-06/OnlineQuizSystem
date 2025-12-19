// Import the Express library to create a router
const express = require('express');
// Create a new router object to define endpoints for /results
const router = express.Router();
// Import Node.js filesystem module with promises
const fs = require('fs').promises;
// Import path module to handle file and directory paths
const path = require('path');

// Define the path to the JSON file that stores results
const RESULTS_FILE = path.join(__dirname, '..', 'data', 'results.json');

/* =========================
   Helpers (functions to read/write data)'
========================= */

// Function to read results from JSON file
async function readResults() {
    try {
        // Read the JSON file as a UTF-8 string
        const data = await fs.readFile(RESULTS_FILE, 'utf8');
        // Parse the string into a JavaScript object/array
        return JSON.parse(data);
    } catch (error) {
        // Log any error to console
        console.error('Error reading results:', error);
        // If file not found or error occurs, return empty array
        return [];
    }
}

// Function to write results array back to JSON file
async function writeResults(results) {
    try {
        // Convert the array to JSON string with indentation and write to file
        await fs.writeFile(RESULTS_FILE, JSON.stringify(results, null, 2));
        // Return true if writing succeeded
        return true;
    } catch (error) {
        // Log error if writing fails
        console.error('Error writing results:', error);
        // Return false to indicate failure
        return false;
    }
}

// Function to calculate various statistics from results
function calculateStatistics(results) {
    // Initialize stats object with default values
    const stats = {
        totalAttempts: results.length, // Total number of results
        averageScore: 0,               // Average score across all results
        passRate: 0,                   // % of results with score >= 60
        totalQuizzesTaken: 0,          // Unique number of quizzes attempted
        totalQuestionsAnswered: 0,     // Total questions answered by all users
        totalCorrectAnswers: 0,        // Total correct answers by all users
        accuracyRate: 0,               // Correct / total questions in %
        byQuiz: {},                     // Stats grouped by quiz
        byDate: {},                     // Stats grouped by submission date
        byHour: {},                     // Stats grouped by submission hour
        topPerformers: []               // Top 10 results by percentage
    };

    // If there are no results, return default stats
    if (results.length === 0) return stats;

    // Variables for overall stats calculation
    let totalScore = 0;       // Sum of all percentages
    let passedCount = 0;      // Number of results with percentage >= 60
    let totalQuestions = 0;   // Total number of questions answered
    let totalCorrect = 0;     // Total correct answers
    const quizIds = new Set(); // To track unique quiz IDs

    // Loop through each result
    results.forEach(result => {
        // Get percentage score of result or default to 0
        const percentage = result.percentage || 0;

        // Add to totalScore
        totalScore += percentage;

        // Count result as pass if percentage >= 60
        if (percentage >= 60) passedCount++;

        // Add quizId to Set to track unique quizzes
        quizIds.add(result.quizId);

        // Add totalQuestions and score for overall calculations
        totalQuestions += result.totalQuestions || 0;
        totalCorrect += result.score || 0;

        // ===== Stats by Quiz =====
        if (!stats.byQuiz[result.quizId]) {
            // Initialize stats for this quiz if not exists
            stats.byQuiz[result.quizId] = {
                quizTitle: result.quizTitle || `Quiz ${result.quizId}`,
                attempts: 0,
                totalScore: 0,
                averageScore: 0,
                passed: 0,
                passRate: 0
            };
        }

        // Get quiz stats object
        const quizStat = stats.byQuiz[result.quizId];
        quizStat.attempts++;             // Increment number of attempts
        quizStat.totalScore += percentage; // Add score
        if (percentage >= 60) quizStat.passed++; // Increment passes
        quizStat.averageScore = quizStat.totalScore / quizStat.attempts; // Recalculate avg
        quizStat.passRate = (quizStat.passed / quizStat.attempts) * 100; // Recalculate pass rate

        // ===== Stats by Date =====
        const date = new Date(result.submittedAt).toISOString().split('T')[0]; // Get date string
        if (!stats.byDate[date]) {
            // Initialize date stats if not exists
            stats.byDate[date] = { attempts: 0, totalScore: 0, averageScore: 0 };
        }
        stats.byDate[date].attempts++;                 // Increment attempts for this date
        stats.byDate[date].totalScore += percentage;  // Add score
        stats.byDate[date].averageScore =
            stats.byDate[date].totalScore / stats.byDate[date].attempts; // Recalculate avg

        // ===== Stats by Hour =====
        const hour = new Date(result.submittedAt).getHours(); // Get hour from timestamp
        stats.byHour[hour] = (stats.byHour[hour] || 0) + 1;   // Increment count for that hour
    });

    // Calculate overall average score
    stats.averageScore = totalScore / results.length;
    // Calculate overall pass rate
    stats.passRate = (passedCount / results.length) * 100;
    // Count unique quizzes attempted
    stats.totalQuizzesTaken = quizIds.size;
    // Total questions answered by all users
    stats.totalQuestionsAnswered = totalQuestions;
    // Total correct answers
    stats.totalCorrectAnswers = totalCorrect;
    // Accuracy rate (correct / total questions)
    stats.accuracyRate = totalQuestions > 0 ? (totalCorrect / totalQuestions) * 100 : 0;

    // Top 10 performers sorted by percentage descending
    stats.topPerformers = [...results]
        .sort((a, b) => (b.percentage || 0) - (a.percentage || 0))
        .slice(0, 10);

    // Return calculated statistics
    return stats;
}

/* ======================
   ROUTES
====================== */

// GET /results/stats/summary => Returns summary statistics
router.get('/stats/summary', async (req, res) => {
    try {
        const results = await readResults(); // Read all results
        res.json({ success: true, data: calculateStatistics(results) }); // Send stats as JSON
    } catch (error) {
        console.error('Error in stats/summary:', error);
        res.status(500).json({ success: false, error: 'Failed to calculate stats' });
    }
});

// ===== CRUD ROUTES =====

// GET /results => Get all results
router.get('/', async (req, res) => {
    try {
        const results = await readResults(); // Read results from file
        res.json({ success: true, count: results.length, data: results }); // Return results
    } catch (error) {
        console.error('Error getting results:', error);
        res.status(500).json({ success: false, error: 'Failed to get results' });
    }
});

// GET /results/:id => Get a single result by ID
router.get('/:id', async (req, res) => {
    try {
        const results = await readResults(); // Read all results
        const result = results.find(r => r.id === parseInt(req.params.id)); // Find by ID
        if (!result) return res.status(404).json({ success: false, error: 'Not found' });
        res.json({ success: true, data: result }); // Return the result
    } catch (error) {
        console.error('Error getting result:', error);
        res.status(500).json({ success: false, error: 'Failed to get result' });
    }
});

// POST /results => Add a new result
router.post('/', async (req, res) => {
    try {
        console.log('Received POST request to /results:', req.body);

        const { quizId, score, totalQuestions, quizTitle } = req.body; // Get data from request

        // Validate required fields
        if (quizId === undefined || score === undefined || totalQuestions === undefined) {
            console.log('Missing fields:', { quizId, score, totalQuestions });
            return res.status(400).json({ 
                success: false, 
                error: 'Missing required fields',
                received: req.body 
            });
        }

        const results = await readResults(); // Read existing results

        // Create new result object
        const newResult = {
            id: Date.now(), // Unique ID using timestamp
            quizId: parseInt(quizId),
            quizTitle: quizTitle || `Quiz ${quizId}`,
            score: parseInt(score),
            totalQuestions: parseInt(totalQuestions),
            percentage: Math.round((parseInt(score) / parseInt(totalQuestions)) * 100),
            submittedAt: new Date().toISOString() // Current timestamp
        };

        console.log('New result to save:', newResult);

        results.push(newResult); // Add new result to array

        const writeSuccess = await writeResults(results); // Save array back to file
        if (!writeSuccess) {
            throw new Error('Failed to write to results file');
        }

        console.log('Result saved successfully');

        // Respond with success
        res.status(201).json({ 
            success: true, 
            message: 'Result saved successfully', 
            data: newResult 
        });

    } catch (error) {
        console.error('Error in POST /results:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to save result',
            details: error.message 
        });
    }
});

// DELETE /results/:id => Delete a result by ID
router.delete('/:id', async (req, res) => {
    try {
        const results = await readResults(); // Read existing results
        const index = results.findIndex(r => r.id === parseInt(req.params.id)); // Find index by ID
        if (index === -1) return res.status(404).json({ success: false, error: 'Not found' });

        const deleted = results.splice(index, 1)[0]; // Remove result from array
        await writeResults(results); // Save updated array
        res.json({ success: true, data: deleted }); // Return deleted result
    } catch (error) {
        console.error('Error deleting result:', error);
        res.status(500).json({ success: false, error: 'Failed to delete result' });
    }
});

// DELETE /results => Clear all results
router.delete('/', async (req, res) => {
    try {
        await writeResults([]); // Overwrite file with empty array
        res.json({ success: true, message: 'All results cleared' });
    } catch (error) {
        console.error('Error clearing results:', error);
        res.status(500).json({ success: false, error: 'Failed to clear results' });
    }
});

// Export the router so it can be imported in server.js or app.js
module.exports = router;
