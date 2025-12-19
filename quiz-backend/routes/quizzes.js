// routes/quizzes.js - Quiz API Routes
const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const path = require('path');

const QUIZZES_FILE = path.join(__dirname, '..', 'data', 'quizzes.json');

// Helper function to read quizzes
async function readQuizzes() {
    try {
        const data = await fs.readFile(QUIZZES_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading quizzes:', error);
        return [];
    }
}

// Helper function to write quizzes
async function writeQuizzes(quizzes) {
    try {
        await fs.writeFile(QUIZZES_FILE, JSON.stringify(quizzes, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing quizzes:', error);
        return false;
    }
}

// GET all quizzes
router.get('/', async (req, res) => {
    try {
        const quizzes = await readQuizzes();
        
        // Apply filters if provided
        let filteredQuizzes = quizzes;
        
        // Filter by category
        if (req.query.category) {
            filteredQuizzes = filteredQuizzes.filter(q => q.category === req.query.category);
        }
        
        // Filter by search term
        if (req.query.search) {
            const searchLower = req.query.search.toLowerCase();
            filteredQuizzes = filteredQuizzes.filter(q => 
                q.title.toLowerCase().includes(searchLower) || 
                q.description.toLowerCase().includes(searchLower)
            );
        }
        
        // Filter by difficulty (if available)
        if (req.query.difficulty) {
            filteredQuizzes = filteredQuizzes.filter(q => 
                q.difficulty === req.query.difficulty
            );
        }
        
        // Sort quizzes
        const sortBy = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.sortOrder || 'desc';
        
        filteredQuizzes.sort((a, b) => {
            let aValue = a[sortBy];
            let bValue = b[sortBy];
            
            if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
                aValue = new Date(aValue);
                bValue = new Date(bValue);
            }
            
            if (sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });
        
        // Pagination
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;
        
        const paginatedQuizzes = filteredQuizzes.slice(startIndex, endIndex);
        
        res.json({
            success: true,
            count: paginatedQuizzes.length,
            total: filteredQuizzes.length,
            page: page,
            totalPages: Math.ceil(filteredQuizzes.length / limit),
            data: paginatedQuizzes
        });
        
    } catch (error) {
        console.error('Error fetching quizzes:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to fetch quizzes' 
        });
    }
});

// GET single quiz
router.get('/:id', async (req, res) => {
    try {
        const quizzes = await readQuizzes();
        const quiz = quizzes.find(q => q.id === parseInt(req.params.id));
        
        if (!quiz) {
            return res.status(404).json({ 
                success: false, 
                error: 'Quiz not found' 
            });
        }
        
        res.json({
            success: true,
            data: quiz
        });
        
    } catch (error) {
        console.error('Error fetching quiz:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to fetch quiz' 
        });
    }
});

// POST create new quiz
router.post('/', async (req, res) => {
    try {
        const quizData = req.body;
        
        // Validate required fields
        if (!quizData.title || !quizData.questions || !Array.isArray(quizData.questions)) {
            return res.status(400).json({ 
                success: false, 
                error: 'Missing required fields: title and questions array' 
            });
        }
        
        const quizzes = await readQuizzes();
        
        // Validate questions
        for (let i = 0; i < quizData.questions.length; i++) {
            const question = quizData.questions[i];
            if (!question.question || !question.options || !Array.isArray(question.options)) {
                return res.status(400).json({ 
                    success: false, 
                    error: `Question ${i + 1} is missing required fields` 
                });
            }
            if (question.correctAnswer === undefined || question.correctAnswer === null) {
                return res.status(400).json({ 
                    success: false, 
                    error: `Question ${i + 1} is missing correctAnswer` 
                });
            }
        }
        
        // Create new quiz
        const newQuiz = {
            id: Date.now(),
            title: quizData.title,
            description: quizData.description || '',
            category: quizData.category || 'general',
            timeLimit: quizData.timeLimit || 10,
            passingScore: quizData.passingScore || 60,
            shuffleQuestions: quizData.shuffleQuestions || false,
            showResults: quizData.showResults || true,
            allowRetake: quizData.allowRetake || false,
            requireLogin: quizData.requireLogin || false,
            questions: quizData.questions,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        quizzes.push(newQuiz);
        
        const writeSuccess = await writeQuizzes(quizzes);
        if (!writeSuccess) {
            throw new Error('Failed to save quiz');
        }
        
        res.status(201).json({
            success: true,
            message: 'Quiz created successfully',
            data: newQuiz
        });
        
    } catch (error) {
        console.error('Error creating quiz:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to create quiz' 
        });
    }
});

// PUT update quiz
router.put('/:id', async (req, res) => {
    try {
        const quizzes = await readQuizzes();
        const quizIndex = quizzes.findIndex(q => q.id === parseInt(req.params.id));
        
        if (quizIndex === -1) {
            return res.status(404).json({ 
                success: false, 
                error: 'Quiz not found' 
            });
        }
        
        const updatedQuiz = {
            ...quizzes[quizIndex],
            ...req.body,
            updatedAt: new Date().toISOString()
        };
        
        // Keep the original ID and creation date
        updatedQuiz.id = quizzes[quizIndex].id;
        updatedQuiz.createdAt = quizzes[quizIndex].createdAt;
        
        quizzes[quizIndex] = updatedQuiz;
        
        const writeSuccess = await writeQuizzes(quizzes);
        if (!writeSuccess) {
            throw new Error('Failed to update quiz');
        }
        
        res.json({
            success: true,
            message: 'Quiz updated successfully',
            data: updatedQuiz
        });
        
    } catch (error) {
        console.error('Error updating quiz:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to update quiz' 
        });
    }
});

// DELETE quiz
router.delete('/:id', async (req, res) => {
    try {
        const quizzes = await readQuizzes();
        const quizIndex = quizzes.findIndex(q => q.id === parseInt(req.params.id));
        
        if (quizIndex === -1) {
            return res.status(404).json({ 
                success: false, 
                error: 'Quiz not found' 
            });
        }
        
        const deletedQuiz = quizzes.splice(quizIndex, 1)[0];
        
        const writeSuccess = await writeQuizzes(quizzes);
        if (!writeSuccess) {
            throw new Error('Failed to delete quiz');
        }
        
        res.json({
            success: true,
            message: 'Quiz deleted successfully',
            data: deletedQuiz
        });
        
    } catch (error) {
        console.error('Error deleting quiz:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to delete quiz' 
        });
    }
});

// GET quiz categories
router.get('/categories/all', async (req, res) => {
    try {
        const quizzes = await readQuizzes();
        const categories = {};
        
        quizzes.forEach(quiz => {
            if (!categories[quiz.category]) {
                categories[quiz.category] = {
                    name: quiz.category,
                    count: 0,
                    totalQuestions: 0
                };
            }
            categories[quiz.category].count++;
            categories[quiz.category].totalQuestions += quiz.questions.length;
        });
        
        const categoriesArray = Object.values(categories);
        
        res.json({
            success: true,
            data: categoriesArray
        });
        
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to fetch categories' 
        });
    }
});

module.exports = router;