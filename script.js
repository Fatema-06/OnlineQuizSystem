// script.js - Complete Enhanced Version
document.addEventListener('DOMContentLoaded', function() {
    // API Configuration
    const API_BASE_URL = 'http://localhost:3000/api';
    
    // DOM Elements
    const loadingScreen = document.getElementById('loading-screen');
    const studentView = document.getElementById('student-view');
    const teacherView = document.getElementById('teacher-view');
    const studentViewBtn = document.getElementById('student-view-btn');
    const teacherViewBtn = document.getElementById('teacher-view-btn');
    const notificationContainer = document.getElementById('notification-container');
    
    // Student View Elements
    const welcomeScreen = document.getElementById('welcome-screen');
    const quizScreen = document.getElementById('quiz-screen');
    const resultsScreen = document.getElementById('results-screen');
    const startBtn = document.getElementById('start-btn');
    const refreshBtn = document.getElementById('refresh-btn');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const restartBtn = document.getElementById('restart-btn');
    const shareBtn = document.getElementById('share-btn');
    const certificateBtn = document.getElementById('certificate-btn');
    const hintBtn = document.getElementById('hint-btn');
    const markBtn = document.getElementById('mark-btn');
    const questionText = document.getElementById('question-text');
    const optionsContainer = document.getElementById('options-container');
    const currentQuestionElement = document.getElementById('current-question');
    const totalQuestionsElement = document.getElementById('total-questions');
    const timerText = document.getElementById('timer-text');
    const timerCircle = document.getElementById('timer-circle');
    const scoreElement = document.getElementById('score');
    const maxScoreElement = document.getElementById('max-score');
    const correctAnswersElement = document.getElementById('correct-answers');
    const incorrectAnswersElement = document.getElementById('incorrect-answers');
    const timeUsedElement = document.getElementById('time-used');
    const rankElement = document.getElementById('rank');
    const feedbackElement = document.getElementById('feedback');
    const quizList = document.getElementById('quiz-list');
    const emptyState = document.getElementById('empty-state');
    const quizSearch = document.getElementById('quiz-search');
    const progressFill = document.getElementById('progress-fill');
    const quizTitleDisplay = document.getElementById('quiz-title-display');
    const pointsElement = document.getElementById('points');
    const hintBox = document.getElementById('hint-box');
    
    // Teacher View Elements
    const createQuizScreen = document.getElementById('create-quiz-screen');
    const manageQuizzesScreen = document.getElementById('manage-quizzes-screen');
    const analyticsScreen = document.getElementById('analytics-screen');
    const createQuizBtn = document.getElementById('create-quiz-btn');
    const manageQuizzesBtn = document.getElementById('manage-quizzes-btn');
    const analyticsBtn = document.getElementById('analytics-btn');
    const addMcqBtn = document.getElementById('add-mcq-btn');
    const addTfBtn = document.getElementById('add-tf-btn');
    const saveQuizBtn = document.getElementById('save-quiz-btn');
    const prevStepBtn = document.getElementById('prev-step-btn');
    const nextStepBtn = document.getElementById('next-step-btn');
    const questionsContainer = document.getElementById('questions-container');
    const quizzesList = document.getElementById('quizzes-list');
    const categoryFilter = document.getElementById('category-filter');
    const manageSearch = document.getElementById('manage-search');
    const totalQuestionsCreated = document.getElementById('total-questions-created');
    const totalQuizzesCreated = document.getElementById('total-quizzes-created');
    const totalAttemptsElement = document.getElementById('total-attempts');
    const averageScoreElement = document.getElementById('average-score');
    const passRateElement = document.getElementById('pass-rate');
    const applyDateBtn = document.getElementById('apply-date-btn');
    
    // Form Elements
    const quizTitle = document.getElementById('quiz-title');
    const quizDescription = document.getElementById('quiz-description');
    const quizCategory = document.getElementById('quiz-category');
    const quizTime = document.getElementById('quiz-time');
    const passingScore = document.getElementById('passing-score');
    const passingScoreValue = document.getElementById('passing-score-value');
    const startDate = document.getElementById('start-date');
    const endDate = document.getElementById('end-date');
    
    // Global State
    let quizzes = [];
    let currentQuiz = null;
    let currentQuestion = 0;
    let userAnswers = [];
    let markedQuestions = [];
    let score = 0;
    let timeLeft = 0;
    let totalTime = 0;
    let timer;
    let startTime;
    let performanceChart = null;
    let analyticsChart = null;
    let currentStep = 1;
    
    // Default hints for questions
    const defaultHints = {
        "What is the capital of France?": "It's known as the City of Light",
        "Which planet is known as the Red Planet?": "It's the fourth planet from the Sun",
        "What is the largest mammal in the world?": "It lives in the ocean",
        "Which element has the chemical symbol 'O'?": "It's essential for breathing",
        "Who painted the Mona Lisa?": "He was also an inventor"
    };
    
    // Initialize the application
    async function init() {
        showLoading(true);
        
        try {
            // Setup event listeners
            setupEventListeners();
            
            // Fetch initial data
            await Promise.all([
                fetchQuizzes(),
                fetchStats()
            ]);
            
            // Load UI
            loadQuizList();
            loadQuizzesForManagement();
            
            // Set default dates for analytics
            const today = new Date().toISOString().split('T')[0];
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            startDate.value = weekAgo.toISOString().split('T')[0];
            endDate.value = today;
            
            showNotification('Welcome to QuizMaster Pro!', 'success');
            
        } catch (error) {
            console.error('Initialization error:', error);
            showNotification('Failed to load data. Using local storage.', 'warning');
            
            // Fallback to localStorage
            if (!localStorage.getItem('quizzes')) {
                localStorage.setItem('quizzes', JSON.stringify(getDefaultQuizzes()));
            }
            quizzes = JSON.parse(localStorage.getItem('quizzes'));
        } finally {
            showLoading(false);
        }
    }
    
    // Get default quizzes
    function getDefaultQuizzes() {
        return [
            {
                id: 1,
                title: "General Knowledge",
                description: "Test your general knowledge with these 5 questions",
                category: "general",
                timeLimit: 5,
                passingScore: 60,
                questions: [
                    {
                        question: "What is the capital of France?",
                        options: ["London", "Berlin", "Paris", "Madrid"],
                        correctAnswer: 2
                    },
                    {
                        question: "Which planet is known as the Red Planet?",
                        options: ["Venus", "Mars", "Jupiter", "Saturn"],
                        correctAnswer: 1
                    },
                    {
                        question: "What is the largest mammal in the world?",
                        options: ["Elephant", "Blue Whale", "Giraffe", "Polar Bear"],
                        correctAnswer: 1
                    },
                    {
                        question: "Which element has the chemical symbol 'O'?",
                        options: ["Gold", "Oxygen", "Osmium", "Oganesson"],
                        correctAnswer: 1
                    },
                    {
                        question: "Who painted the Mona Lisa?",
                        options: ["Vincent van Gogh", "Pablo Picasso", "Leonardo da Vinci", "Michelangelo"],
                        correctAnswer: 2
                    }
                ],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: 2,
                title: "Science Quiz",
                description: "Test your science knowledge",
                category: "science",
                timeLimit: 3,
                passingScore: 70,
                questions: [
                    {
                        question: "What is the chemical formula for water?",
                        options: ["H2O", "CO2", "NaCl", "O2"],
                        correctAnswer: 0
                    },
                    {
                        question: "Which gas do plants absorb from the atmosphere?",
                        options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"],
                        correctAnswer: 1
                    }
                ],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        ];
    }
    
    // API Functions - FIXED VERSIONS
    async function fetchQuizzes() {
        try {
            const response = await fetch(`${API_BASE_URL}/quizzes`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            quizzes = result.data || result;

            // Update UI
            document.getElementById('total-quizzes').textContent = quizzes.length;
            emptyState.style.display = quizzes.length === 0 ? 'block' : 'none';

        } catch (error) {
            console.error('Error fetching quizzes:', error);
            // Fallback to localStorage
            if (!localStorage.getItem('quizzes')) {
                localStorage.setItem('quizzes', JSON.stringify(getDefaultQuizzes()));
            }
            quizzes = JSON.parse(localStorage.getItem('quizzes'));
        }
    }

    async function fetchStats() {
        try {
            const response = await fetch(`${API_BASE_URL}/results/stats/summary`);
            if (response.ok) {
                const result = await response.json();
                if (result.data) {
                    updateStatsUI(result.data);
                }
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    }
    
    async function saveQuizToAPI(quizData) {
        try {
            const response = await fetch(`${API_BASE_URL}/quizzes`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(quizData)
            });
            
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.error || 'Failed to save quiz');
            }
            
            showNotification('Quiz saved successfully!', 'success');
            return result.data || result;
            
        } catch (error) {
            console.error('Error saving quiz:', error);
            showNotification('Failed to save quiz. Saving locally.', 'warning');
            
            // Fallback to localStorage
            quizData.id = Date.now();
            quizzes.push(quizData);
            localStorage.setItem('quizzes', JSON.stringify(quizzes));
            return quizData;
        }
    }
    
    async function deleteQuizFromAPI(quizId) {
        try {
            const response = await fetch(`${API_BASE_URL}/quizzes/${quizId}`, {
                method: 'DELETE'
            });
            
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.error || 'Failed to delete quiz');
            }
            
            showNotification('Quiz deleted successfully!', 'success');
            return result;
            
        } catch (error) {
            console.error('Error deleting quiz:', error);
            showNotification('Failed to delete from server. Deleted locally.', 'warning');
            return { success: false };
        }
    }
    
    // FIXED SUBMIT RESULT FUNCTION
    async function submitResult(resultData) {
        try {
            console.log('Submitting result to API:', resultData);
            
            // Prepare the data in the format expected by backend
            const apiData = {
                quizId: resultData.quizId,
                quizTitle: resultData.quizTitle,
                score: resultData.score,
                totalQuestions: resultData.totalQuestions
            };
            
            const response = await fetch(`${API_BASE_URL}/results`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(apiData)
            });
            
            console.log('Response status:', response.status);
            const result = await response.json();
            console.log('API Response:', result);
            
            if (!response.ok) {
                throw new Error(result.error || `Failed to submit result: ${response.status}`);
            }
            
            showNotification('Result saved successfully to server!', 'success');
            return result;
            
        } catch (error) {
            console.error('Error submitting result:', error);
            showNotification('Failed to save result to server. Saving locally.', 'warning');
            saveResultLocally(resultData);
            return { success: false, data: resultData };
        }
    }
    
    async function fetchAnalytics() {
        try {
            const response = await fetch(`${API_BASE_URL}/results/stats/summary`);
            if (response.ok) {
                const result = await response.json();
                if (result.data) {
                    updateStatsUI(result.data);
                }
            }
        } catch (error) {
            console.error('Error fetching analytics:', error);
        }
    }
    
    // UI Helper Functions
    function showLoading(show) {
        if (show) {
            loadingScreen.style.display = 'flex';
            loadingScreen.style.opacity = '1';
        } else {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }
    }
    
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        
        notification.innerHTML = `
            <i class="${icons[type]}"></i>
            <div class="notification-content">
                <h4>${type.charAt(0).toUpperCase() + type.slice(1)}</h4>
                <p>${message}</p>
            </div>
            <button class="notification-close"><i class="fas fa-times"></i></button>
        `;
        
        notificationContainer.appendChild(notification);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        }, 5000);
        
        // Close button
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });
    }
    
    function updateStatsUI(stats) {
        if (!stats) return;
        
        totalAttemptsElement.textContent = stats.totalAttempts || 0;
        averageScoreElement.textContent = `${stats.averageScore ? stats.averageScore.toFixed(1) : 0}%`;
        passRateElement.textContent = `${stats.passRate ? stats.passRate.toFixed(1) : 0}%`;
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // Navigation
        studentViewBtn.addEventListener('click', () => switchView('student'));
        teacherViewBtn.addEventListener('click', () => switchView('teacher'));
        
        // Student View
        startBtn.addEventListener('click', startQuiz);
        refreshBtn.addEventListener('click', refreshQuizzes);
        prevBtn.addEventListener('click', previousQuestion);
        nextBtn.addEventListener('click', nextQuestion);
        restartBtn.addEventListener('click', restartQuiz);
        shareBtn.addEventListener('click', shareResults);
        certificateBtn.addEventListener('click', downloadCertificate);
        hintBtn.addEventListener('click', showHint);
        markBtn.addEventListener('click', toggleMarkQuestion);
        quizSearch.addEventListener('input', filterQuizzes);
        
        // Teacher View
        createQuizBtn.addEventListener('click', () => switchTeacherScreen('create'));
        manageQuizzesBtn.addEventListener('click', () => switchTeacherScreen('manage'));
        analyticsBtn.addEventListener('click', () => switchTeacherScreen('analytics'));
        addMcqBtn.addEventListener('click', addQuestion);
        addTfBtn.addEventListener('click', addTrueFalseQuestion);
        saveQuizBtn.addEventListener('click', saveQuiz);
        prevStepBtn.addEventListener('click', previousStep);
        nextStepBtn.addEventListener('click', nextStep);
        categoryFilter.addEventListener('change', filterManagedQuizzes);
        manageSearch.addEventListener('input', filterManagedQuizzes);
        applyDateBtn.addEventListener('click', fetchAnalytics);
        
        // Form listeners
        quizTitle.addEventListener('input', updateCharCount);
        quizDescription.addEventListener('input', updateCharCount);
        passingScore.addEventListener('input', updatePassingScore);
        
        // Initialize char counters
        updateCharCount();
        updatePassingScore();
    }
    
    // Switch between student and teacher views
    function switchView(view) {
        if (view === 'student') {
            studentView.classList.add('active');
            teacherView.classList.remove('active');
            studentViewBtn.classList.add('active');
            teacherViewBtn.classList.remove('active');
            showScreen(welcomeScreen);
        } else {
            studentView.classList.remove('active');
            teacherView.classList.add('active');
            studentViewBtn.classList.remove('active');
            teacherViewBtn.classList.add('active');
            switchTeacherScreen('create');
        }
    }
    
    // Switch between teacher screens
    function switchTeacherScreen(screen) {
        if (screen === 'create') {
            createQuizScreen.classList.add('active');
            manageQuizzesScreen.classList.remove('active');
            analyticsScreen.classList.remove('active');
        } else if (screen === 'manage') {
            createQuizScreen.classList.remove('active');
            manageQuizzesScreen.classList.add('active');
            analyticsScreen.classList.remove('active');
            loadQuizzesForManagement();
        } else if (screen === 'analytics') {
            createQuizScreen.classList.remove('active');
            manageQuizzesScreen.classList.remove('active');
            analyticsScreen.classList.add('active');
            fetchAnalytics();
        }
    }
    
    // Load quizzes for student selection
    function loadQuizList() {
        quizList.innerHTML = '';
        
        if (quizzes.length === 0) {
            emptyState.style.display = 'block';
            return;
        }
        
        emptyState.style.display = 'none';
        
        const searchTerm = quizSearch.value.toLowerCase();
        
        quizzes.forEach((quiz, index) => {
            // Filter by search term
            if (searchTerm && 
                !quiz.title.toLowerCase().includes(searchTerm) && 
                !quiz.description.toLowerCase().includes(searchTerm)) {
                return;
            }
            
            const quizItem = document.createElement('div');
            quizItem.classList.add('quiz-item');
            quizItem.dataset.quizId = quiz.id;
            
            // Determine difficulty based on questions count
            let difficulty = 'easy';
            let difficultyClass = 'difficulty-easy';
            if (quiz.questions.length > 8) {
                difficulty = 'hard';
                difficultyClass = 'difficulty-hard';
            } else if (quiz.questions.length > 4) {
                difficulty = 'medium';
                difficultyClass = 'difficulty-medium';
            }
            
            // Get category icon
            const categoryIcons = {
                'general': 'fas fa-globe',
                'science': 'fas fa-flask',
                'history': 'fas fa-landmark',
                'math': 'fas fa-calculator',
                'programming': 'fas fa-code',
                'other': 'fas fa-question'
            };
            
            const iconClass = categoryIcons[quiz.category] || categoryIcons.other;
            
            quizItem.innerHTML = `
                <div class="quiz-icon">
                    <i class="${iconClass}"></i>
                </div>
                <div class="quiz-details">
                    <h4>${quiz.title}</h4>
                    <p>${quiz.description}</p>
                    <div class="quiz-meta">
                        <span class="meta-item"><i class="fas fa-question-circle"></i> ${quiz.questions.length} questions</span>
                        <span class="meta-item"><i class="fas fa-clock"></i> ${quiz.timeLimit} min</span>
                        <span class="meta-item"><i class="fas fa-trophy"></i> ${quiz.passingScore}% to pass</span>
                    </div>
                </div>
                <div class="quiz-difficulty ${difficultyClass}">${difficulty}</div>
            `;
            
            quizItem.addEventListener('click', () => {
                document.querySelectorAll('.quiz-item').forEach(item => {
                    item.classList.remove('selected');
                });
                quizItem.classList.add('selected');
                currentQuiz = quiz;
            });
            
            quizList.appendChild(quizItem);
        });
        
        // Select the first quiz by default
        if (quizzes.length > 0 && !currentQuiz) {
            const firstQuizItem = quizList.firstChild;
            if (firstQuizItem) {
                firstQuizItem.classList.add('selected');
                currentQuiz = quizzes.find(q => q.id == firstQuizItem.dataset.quizId);
            }
        }
    }
    
    // Filter quizzes based on search
    function filterQuizzes() {
        loadQuizList();
    }
    
    // Refresh quizzes list
    async function refreshQuizzes() {
        showLoading(true);
        try {
            await fetchQuizzes();
            loadQuizList();
            showNotification('Quizzes refreshed successfully!', 'success');
        } catch (error) {
            showNotification('Failed to refresh quizzes', 'error');
        } finally {
            showLoading(false);
        }
    }
    
    // Start the quiz
    function startQuiz() {
        if (!currentQuiz) {
            showNotification('Please select a quiz first!', 'warning');
            return;
        }
        
        showScreen(quizScreen);
        currentQuestion = 0;
        userAnswers = Array(currentQuiz.questions.length).fill(null);
        markedQuestions = [];
        timeLeft = currentQuiz.timeLimit * 60;
        totalTime = timeLeft;
        startTime = Date.now();
        
        // Update UI
        quizTitleDisplay.textContent = currentQuiz.title;
        updateTimerDisplay();
        updateProgressBar();
        displayQuestion();
        startTimer();
        
        // Reset hint
        hintBox.textContent = 'Hint will appear here when available';
        hintBox.style.display = 'none';
    }
    
    // Display the current question
    function displayQuestion() {
        const question = currentQuiz.questions[currentQuestion];
        questionText.textContent = question.question;
        currentQuestionElement.textContent = currentQuestion + 1;
        totalQuestionsElement.textContent = currentQuiz.questions.length;
        
        // Update progress bar
        updateProgressBar();
        
        // Clear previous options
        optionsContainer.innerHTML = '';
        
        // Add new options
        question.options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.classList.add('option');
            if (userAnswers[currentQuestion] === index) {
                optionElement.classList.add('selected');
            }
            
            optionElement.innerHTML = `
                <div class="option-number">${String.fromCharCode(65 + index)}</div>
                <div class="option-text">${option}</div>
            `;
            
            optionElement.addEventListener('click', () => selectOption(index));
            optionsContainer.appendChild(optionElement);
        });
        
        // Update button states
        prevBtn.disabled = currentQuestion === 0;
        nextBtn.textContent = currentQuestion === currentQuiz.questions.length - 1 ? 'Finish Quiz' : 'Next';
        
        // Update mark button
        const isMarked = markedQuestions.includes(currentQuestion);
        markBtn.innerHTML = isMarked ? 
            '<i class="fas fa-bookmark"></i> Unmark Question' : 
            '<i class="far fa-bookmark"></i> Mark for Review';
        
        // Update points
        updatePoints();
    }
    
    // Select an option
    function selectOption(optionIndex) {
        userAnswers[currentQuestion] = optionIndex;
        
        // Update UI to show selected option
        document.querySelectorAll('.option').forEach((option, index) => {
            if (index === optionIndex) {
                option.classList.add('selected');
            } else {
                option.classList.remove('selected');
            }
        });
        
        // Update points immediately
        updatePoints();
    }
    
    // Update points display
    function updatePoints() {
        let currentPoints = 0;
        for (let i = 0; i <= currentQuestion; i++) {
            if (userAnswers[i] === currentQuiz.questions[i].correctAnswer) {
                currentPoints++;
            }
        }
        pointsElement.textContent = currentPoints;
    }
    
    // Navigate to the next question
    function nextQuestion() {
        if (currentQuestion < currentQuiz.questions.length - 1) {
            currentQuestion++;
            displayQuestion();
        } else {
            finishQuiz();
        }
    }
    
    // Navigate to the previous question
    function previousQuestion() {
        if (currentQuestion > 0) {
            currentQuestion--;
            displayQuestion();
        }
    }
    
    // Toggle mark question
    function toggleMarkQuestion() {
        const index = markedQuestions.indexOf(currentQuestion);
        if (index === -1) {
            markedQuestions.push(currentQuestion);
            markBtn.innerHTML = '<i class="fas fa-bookmark"></i> Unmark Question';
            showNotification('Question marked for review', 'info');
        } else {
            markedQuestions.splice(index, 1);
            markBtn.innerHTML = '<i class="far fa-bookmark"></i> Mark for Review';
            showNotification('Question unmarked', 'info');
        }
    }
    
    // Show hint for current question
    function showHint() {
        const question = currentQuiz.questions[currentQuestion].question;
        const hint = defaultHints[question] || "No hint available for this question.";
        hintBox.textContent = hint;
        hintBox.style.display = 'block';
        hintBox.style.animation = 'fadeIn 0.5s ease';
    }
    
    // FIXED: Finish the quiz and show results
    async function finishQuiz() {
        clearInterval(timer);
        const timeUsed = Math.floor((Date.now() - startTime) / 1000);
        calculateScore();
        showResults(timeUsed);
        showScreen(resultsScreen);
        
        // Submit result to API
        const resultData = {
            quizId: currentQuiz.id,
            quizTitle: currentQuiz.title,
            score: score,
            totalQuestions: currentQuiz.questions.length,
            timeUsed: timeUsed,
            percentage: Math.round((score / currentQuiz.questions.length) * 100),
            answers: userAnswers,
            markedQuestions: markedQuestions
        };
        
        console.log('Quiz finished, saving result:', resultData);
        await submitResult(resultData);
    }
    
    // Calculate the final score
    function calculateScore() {
        score = 0;
        currentQuiz.questions.forEach((question, index) => {
            if (userAnswers[index] === question.correctAnswer) {
                score++;
            }
        });
    }
    
    // Show the results screen
    function showResults(timeUsed) {
        const totalQuestions = currentQuiz.questions.length;
        const percentage = Math.round((score / totalQuestions) * 100);
        const minutes = Math.floor(timeUsed / 60);
        const seconds = timeUsed % 60;
        const timeUsedStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        // Update score display
        scoreElement.textContent = score;
        maxScoreElement.textContent = totalQuestions;
        correctAnswersElement.textContent = score;
        incorrectAnswersElement.textContent = totalQuestions - score;
        timeUsedElement.textContent = timeUsedStr;
        
        // Determine rank
        let rank = 'Beginner';
        if (percentage >= 90) rank = 'Expert';
        else if (percentage >= 75) rank = 'Advanced';
        else if (percentage >= 60) rank = 'Intermediate';
        rankElement.textContent = rank;
        
        // Update performance chart
        updatePerformanceChart(percentage);
        
        // Generate feedback
        generateFeedback();
    }
    
    // Update performance chart
    function updatePerformanceChart(percentage) {
        const ctx = document.getElementById('performance-chart').getContext('2d');
        
        if (performanceChart) {
            performanceChart.destroy();
        }
        
        performanceChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Correct', 'Incorrect'],
                datasets: [{
                    data: [percentage, 100 - percentage],
                    backgroundColor: ['#4cc9f0', '#f72585'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
    
    // Generate feedback
    function generateFeedback() {
        feedbackElement.innerHTML = '<h3><i class="fas fa-comment-alt"></i> Detailed Feedback</h3>';
        
        currentQuiz.questions.forEach((question, index) => {
            const feedbackItem = document.createElement('div');
            feedbackItem.classList.add('feedback-item');
            
            const isCorrect = userAnswers[index] === question.correctAnswer;
            const answerClass = isCorrect ? 'correct' : 'incorrect';
            const iconClass = isCorrect ? 'fas fa-check-circle' : 'fas fa-times-circle';
            
            feedbackItem.innerHTML = `
                <div class="feedback-header">
                    <i class="${iconClass} ${answerClass}-icon"></i>
                    <h4>Question ${index + 1}: ${question.question}</h4>
                </div>
                <div class="feedback-content">
                    <p><strong>Your answer:</strong> <span class="${answerClass}">${userAnswers[index] !== null ? question.options[userAnswers[index]] : 'Not answered'}</span></p>
                    <p><strong>Correct answer:</strong> <span class="correct">${question.options[question.correctAnswer]}</span></p>
                    ${markedQuestions.includes(index) ? '<p class="marked"><i class="fas fa-bookmark"></i> Marked for review</p>' : ''}
                </div>
            `;
            
            feedbackElement.appendChild(feedbackItem);
        });
    }
    
    // Start the timer
    function startTimer() {
        timer = setInterval(() => {
            timeLeft--;
            updateTimerDisplay();
            
            if (timeLeft <= 0) {
                finishQuiz();
            }
        }, 1000);
    }
    
    // Update the timer display
    function updateTimerDisplay() {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        timerText.textContent = timeStr;
        
        // Update circular timer
        const circumference = 2 * Math.PI * 28;
        const offset = circumference - (timeLeft / (totalTime)) * circumference;
        timerCircle.style.strokeDashoffset = offset;
    }
    
    // Update progress bar
    function updateProgressBar() {
        const progress = ((currentQuestion + 1) / currentQuiz.questions.length) * 100;
        progressFill.style.width = `${progress}%`;
    }
    
    // Restart the quiz
    function restartQuiz() {
        showScreen(welcomeScreen);
        loadQuizList();
    }
    
    // Share results
    function shareResults() {
        const shareText = `I scored ${score}/${currentQuiz.questions.length} on "${currentQuiz.title}" quiz! Try it yourself on QuizMaster Pro!`;
        
        if (navigator.share) {
            navigator.share({
                title: 'My Quiz Results',
                text: shareText,
                url: window.location.href
            });
        } else {
            // Fallback: copy to clipboard
            navigator.clipboard.writeText(shareText).then(() => {
                showNotification('Results copied to clipboard!', 'success');
            });
        }
    }
    
    // Download certificate
    function downloadCertificate() {
        showNotification('Certificate download feature coming soon!', 'info');
    }
    
    // Show a specific screen
    function showScreen(screen) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        screen.classList.add('active');
    }
    
    // Teacher View Functions
    
    // Add a new question (MCQ)
    function addQuestion() {
        const questionCount = document.querySelectorAll('.question-item').length + 1;
        
        const questionItem = document.createElement('div');
        questionItem.classList.add('question-item');
        
        questionItem.innerHTML = `
            <div class="form-group">
                <label><i class="fas fa-question"></i> Question ${questionCount}:</label>
                <input type="text" class="question-text" placeholder="Enter question text">
                <div class="char-count question-char-count">0/200</div>
            </div>
            <div class="options-group">
                <label><i class="fas fa-list-ol"></i> Options:</label>
                <div class="option-input">
                    <input type="text" class="option-text" placeholder="Option A" data-index="0">
                    <input type="radio" name="correct-answer-${questionCount}" value="0" checked>
                    <label class="radio-label"><i class="fas fa-check-circle"></i> Correct</label>
                </div>
                <div class="option-input">
                    <input type="text" class="option-text" placeholder="Option B" data-index="1">
                    <input type="radio" name="correct-answer-${questionCount}" value="1">
                    <label class="radio-label"><i class="fas fa-check-circle"></i> Correct</label>
                </div>
                <div class="option-input">
                    <input type="text" class="option-text" placeholder="Option C" data-index="2">
                    <input type="radio" name="correct-answer-${questionCount}" value="2">
                    <label class="radio-label"><i class="fas fa-check-circle"></i> Correct</label>
                </div>
                <div class="option-input">
                    <input type="text" class="option-text" placeholder="Option D" data-index="3">
                    <input type="radio" name="correct-answer-${questionCount}" value="3">
                    <label class="radio-label"><i class="fas fa-check-circle"></i> Correct</label>
                </div>
            </div>
            <div class="question-actions">
                <button class="btn secondary-btn remove-question-btn">
                    <i class="fas fa-trash"></i> Remove Question
                </button>
                <button class="btn hint-btn add-hint-btn">
                    <i class="fas fa-lightbulb"></i> Add Hint
                </button>
            </div>
            <div class="hint-section" style="display: none;">
                <label><i class="fas fa-lightbulb"></i> Hint:</label>
                <input type="text" class="question-hint" placeholder="Optional hint for this question">
            </div>
        `;
        
        questionsContainer.appendChild(questionItem);
        
        // Add event listeners
        const removeBtn = questionItem.querySelector('.remove-question-btn');
        const addHintBtn = questionItem.querySelector('.add-hint-btn');
        const questionInput = questionItem.querySelector('.question-text');
        const hintSection = questionItem.querySelector('.hint-section');
        
        removeBtn.addEventListener('click', function() {
            questionItem.remove();
            updateQuestionNumbers();
        });
        
        addHintBtn.addEventListener('click', function() {
            hintSection.style.display = hintSection.style.display === 'none' ? 'block' : 'none';
        });
        
        questionInput.addEventListener('input', function() {
            const charCount = questionItem.querySelector('.question-char-count');
            charCount.textContent = `${this.value.length}/200`;
        });
        
        updateQuestionNumbers();
    }
    
    // Add True/False question
    function addTrueFalseQuestion() {
        const questionCount = document.querySelectorAll('.question-item').length + 1;
        
        const questionItem = document.createElement('div');
        questionItem.classList.add('question-item');
        
        questionItem.innerHTML = `
            <div class="form-group">
                <label><i class="fas fa-question"></i> Question ${questionCount} (True/False):</label>
                <input type="text" class="question-text" placeholder="Enter true/false statement">
                <div class="char-count question-char-count">0/200</div>
            </div>
            <div class="options-group">
                <label><i class="fas fa-list-ol"></i> Select correct answer:</label>
                <div class="tf-options">
                    <div class="tf-option">
                        <input type="radio" name="correct-answer-${questionCount}" value="0" checked>
                        <label class="radio-label"><i class="fas fa-check"></i> True</label>
                    </div>
                    <div class="tf-option">
                        <input type="radio" name="correct-answer-${questionCount}" value="1">
                        <label class="radio-label"><i class="fas fa-times"></i> False</label>
                    </div>
                </div>
            </div>
            <div class="question-actions">
                <button class="btn secondary-btn remove-question-btn">
                    <i class="fas fa-trash"></i> Remove Question
                </button>
                <button class="btn hint-btn add-hint-btn">
                    <i class="fas fa-lightbulb"></i> Add Hint
                </button>
            </div>
            <div class="hint-section" style="display: none;">
                <label><i class="fas fa-lightbulb"></i> Hint:</label>
                <input type="text" class="question-hint" placeholder="Optional hint for this question">
            </div>
        `;
        
        questionsContainer.appendChild(questionItem);
        
        // Add event listeners
        const removeBtn = questionItem.querySelector('.remove-question-btn');
        const addHintBtn = questionItem.querySelector('.add-hint-btn');
        const questionInput = questionItem.querySelector('.question-text');
        const hintSection = questionItem.querySelector('.hint-section');
        
        removeBtn.addEventListener('click', function() {
            questionItem.remove();
            updateQuestionNumbers();
        });
        
        addHintBtn.addEventListener('click', function() {
            hintSection.style.display = hintSection.style.display === 'none' ? 'block' : 'none';
        });
        
        questionInput.addEventListener('input', function() {
            const charCount = questionItem.querySelector('.question-char-count');
            charCount.textContent = `${this.value.length}/200`;
        });
        
        updateQuestionNumbers();
    }
    
    // Update question numbers after removal
    function updateQuestionNumbers() {
        const questionItems = document.querySelectorAll('.question-item');
        questionItems.forEach((item, index) => {
            const label = item.querySelector('label');
            const questionNumber = index + 1;
            
            // Update label
            const labelText = label.textContent;
            if (labelText.includes('True/False')) {
                label.innerHTML = `<i class="fas fa-question"></i> Question ${questionNumber} (True/False):`;
            } else {
                label.innerHTML = `<i class="fas fa-question"></i> Question ${questionNumber}:`;
            }
            
            // Update radio button names
            const radioButtons = item.querySelectorAll('input[type="radio"]');
            radioButtons.forEach(radio => {
                radio.name = `correct-answer-${questionNumber}`;
            });
        });
    }
    
    // Form step navigation
    function previousStep() {
        if (currentStep > 1) {
            currentStep--;
            updateStepper();
        }
    }
    
    function nextStep() {
        if (currentStep < 4) {
            // Validate current step
            if (!validateStep(currentStep)) {
                return;
            }
            currentStep++;
            updateStepper();
            
            // If moving to review step, generate preview
            if (currentStep === 4) {
                generateQuizPreview();
            }
        }
    }
    
    function updateStepper() {
        // Update step indicators
        document.querySelectorAll('.step').forEach(step => {
            step.classList.remove('active');
            if (parseInt(step.dataset.step) === currentStep) {
                step.classList.add('active');
            }
        });
        
        // Show/hide form steps
        document.querySelectorAll('.form-step').forEach(step => {
            step.classList.remove('active');
            if (parseInt(step.dataset.step) === currentStep) {
                step.classList.add('active');
            }
        });
        
        // Update button visibility
        prevStepBtn.style.display = currentStep === 1 ? 'none' : 'inline-flex';
        nextStepBtn.style.display = currentStep === 4 ? 'none' : 'inline-flex';
        saveQuizBtn.style.display = currentStep === 4 ? 'inline-flex' : 'none';
    }
    
    function validateStep(step) {
        if (step === 1) {
            if (!quizTitle.value.trim()) {
                showNotification('Please enter a quiz title', 'error');
                return false;
            }
            if (!quizCategory.value) {
                showNotification('Please select a category', 'error');
                return false;
            }
            if (!quizTime.value || quizTime.value < 1) {
                showNotification('Please enter a valid time limit', 'error');
                return false;
            }
        }
        
        if (step === 2) {
            const questionItems = document.querySelectorAll('.question-item');
            if (questionItems.length === 0) {
                showNotification('Please add at least one question', 'error');
                return false;
            }
            
            for (const item of questionItems) {
                const questionText = item.querySelector('.question-text').value.trim();
                if (!questionText) {
                    showNotification('Please enter text for all questions', 'error');
                    return false;
                }
                
                // Check MCQ options
                const optionInputs = item.querySelectorAll('.option-text');
                if (optionInputs.length > 0) {
                    for (const input of optionInputs) {
                        if (!input.value.trim()) {
                            showNotification('Please fill in all options', 'error');
                            return false;
                        }
                    }
                }
            }
        }
        
        return true;
    }
    
    // Generate quiz preview
    function generateQuizPreview() {
        const previewContainer = document.getElementById('quiz-preview');
        previewContainer.innerHTML = '';
        
        const quizData = getQuizDataFromForm();
        
        const preview = document.createElement('div');
        preview.className = 'quiz-preview-content';
        
        preview.innerHTML = `
            <div class="preview-header">
                <h4><i class="fas fa-eye"></i> Quiz Preview</h4>
            </div>
            <div class="preview-info">
                <p><strong>Title:</strong> ${quizData.title}</p>
                <p><strong>Category:</strong> ${quizData.category}</p>
                <p><strong>Description:</strong> ${quizData.description || 'No description'}</p>
                <p><strong>Time Limit:</strong> ${quizData.timeLimit} minutes</p>
                <p><strong>Passing Score:</strong> ${quizData.passingScore}%</p>
                <p><strong>Questions:</strong> ${quizData.questions.length}</p>
            </div>
            <div class="preview-questions">
                <h5>Questions Preview:</h5>
                ${quizData.questions.map((q, i) => `
                    <div class="preview-question">
                        <p><strong>Q${i + 1}:</strong> ${q.question}</p>
                        <p><strong>Correct Answer:</strong> ${q.options[q.correctAnswer]}</p>
                    </div>
                `).join('')}
            </div>
        `;
        
        previewContainer.appendChild(preview);
    }
    
    // Get quiz data from form
    function getQuizDataFromForm() {
        const questionItems = document.querySelectorAll('.question-item');
        const questions = [];
        
        questionItems.forEach((item, index) => {
            const questionText = item.querySelector('.question-text').value.trim();
            const hintInput = item.querySelector('.question-hint');
            const hint = hintInput ? hintInput.value.trim() : '';
            
            // Check if it's a true/false question
            const tfOptions = item.querySelectorAll('.tf-option');
            let options, correctAnswer;
            
            if (tfOptions.length > 0) {
                // True/False question
                options = ['True', 'False'];
                const selectedRadio = item.querySelector('input[type="radio"]:checked');
                correctAnswer = parseInt(selectedRadio.value);
            } else {
                // MCQ question
                const optionInputs = item.querySelectorAll('.option-text');
                options = Array.from(optionInputs).map(input => input.value.trim());
                const selectedRadio = item.querySelector('input[type="radio"]:checked');
                correctAnswer = parseInt(selectedRadio.value);
            }
            
            questions.push({
                question: questionText,
                options: options,
                correctAnswer: correctAnswer,
                hint: hint
            });
        });
        
        return {
            title: quizTitle.value.trim(),
            description: quizDescription.value.trim(),
            category: quizCategory.value,
            timeLimit: parseInt(quizTime.value),
            passingScore: parseInt(passingScore.value),
            shuffleQuestions: document.getElementById('shuffle-questions').checked,
            showResults: document.getElementById('show-results').checked,
            allowRetake: document.getElementById('allow-retake').checked,
            requireLogin: document.getElementById('require-login').checked,
            questions: questions
        };
    }
    
    // Save the new quiz
    async function saveQuiz() {
        if (!validateStep(4)) {
            return;
        }
        
        const quizData = getQuizDataFromForm();
        
        showLoading(true);
        try {
            const savedQuiz = await saveQuizToAPI(quizData);
            
            // Update local state
            quizzes.push(savedQuiz);
            
            // Reset form
            resetQuizForm();
            
            // Switch to manage screen
            switchTeacherScreen('manage');
            
        } catch (error) {
            console.error('Error saving quiz:', error);
        } finally {
            showLoading(false);
        }
    }
    
    // Reset quiz form
    function resetQuizForm() {
        quizTitle.value = '';
        quizDescription.value = '';
        quizCategory.value = '';
        quizTime.value = '10';
        passingScore.value = '60';
        updatePassingScore();
        
        // Reset questions
        questionsContainer.innerHTML = `
            <h4><i class="fas fa-question-circle"></i> Add Questions</h4>
        `;
        
        // Reset steps
        currentStep = 1;
        updateStepper();
        updateCharCount();
    }
    
    // Load quizzes for management
    function loadQuizzesForManagement() {
        quizzesList.innerHTML = '';
        
        if (quizzes.length === 0) {
            quizzesList.innerHTML = '<div class="empty-state"><i class="fas fa-clipboard-list"></i><p>No quizzes created yet.</p></div>';
            return;
        }
        
        const category = categoryFilter.value;
        const searchTerm = manageSearch.value.toLowerCase();
        
        quizzes.forEach(quiz => {
            // Apply filters
            if (category && quiz.category !== category) return;
            if (searchTerm && 
                !quiz.title.toLowerCase().includes(searchTerm) && 
                !quiz.description.toLowerCase().includes(searchTerm)) {
                return;
            }
            
            const quizItem = document.createElement('div');
            quizItem.classList.add('quiz-management-item');
            
            // Get category icon
            const categoryIcons = {
                'general': 'fas fa-globe',
                'science': 'fas fa-flask',
                'history': 'fas fa-landmark',
                'math': 'fas fa-calculator',
                'programming': 'fas fa-code',
                'other': 'fas fa-question'
            };
            
            const iconClass = categoryIcons[quiz.category] || categoryIcons.other;
            
            quizItem.innerHTML = `
                <div class="quiz-info">
                    <div class="quiz-header">
                        <i class="${iconClass}"></i>
                        <h4>${quiz.title}</h4>
                    </div>
                    <p>${quiz.description}</p>
                    <div class="quiz-meta">
                        <span><i class="fas fa-question-circle"></i> ${quiz.questions.length} questions</span>
                        <span><i class="fas fa-clock"></i> ${quiz.timeLimit} min</span>
                        <span><i class="fas fa-calendar"></i> ${new Date(quiz.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
                <div class="quiz-actions">
                    <button class="btn edit-quiz-btn" data-quiz-id="${quiz.id}">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn danger-btn delete-quiz-btn" data-quiz-id="${quiz.id}">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                    <button class="btn preview-quiz-btn" data-quiz-id="${quiz.id}">
                        <i class="fas fa-eye"></i> Preview
                    </button>
                </div>
            `;
            
            quizzesList.appendChild(quizItem);
        });
        
        // Add event listeners
        document.querySelectorAll('.edit-quiz-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const quizId = parseInt(this.dataset.quizId);
                editQuiz(quizId);
            });
        });
        
        document.querySelectorAll('.delete-quiz-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const quizId = parseInt(this.dataset.quizId);
                deleteQuiz(quizId);
            });
        });
        
        document.querySelectorAll('.preview-quiz-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const quizId = parseInt(this.dataset.quizId);
                previewQuiz(quizId);
            });
        });
    }
    
    // Filter managed quizzes
    function filterManagedQuizzes() {
        loadQuizzesForManagement();
    }
    
    // Edit a quiz
    function editQuiz(quizId) {
        showNotification('Edit functionality coming soon!', 'info');
    }
    
    // Delete a quiz
    async function deleteQuiz(quizId) {
        if (!confirm('Are you sure you want to delete this quiz? This action cannot be undone.')) {
            return;
        }
        
        showLoading(true);
        try {
            await deleteQuizFromAPI(quizId);
            
            // Remove from local state
            quizzes = quizzes.filter(quiz => quiz.id !== quizId);
            
            // Update both student and teacher views
            loadQuizList();
            loadQuizzesForManagement();
            
        } catch (error) {
            console.error('Error deleting quiz:', error);
        } finally {
            showLoading(false);
        }
    }
    
    // Preview a quiz
    function previewQuiz(quizId) {
        const quiz = quizzes.find(q => q.id === quizId);
        if (!quiz) return;
        
        // Switch to student view and select this quiz
        switchView('student');
        currentQuiz = quiz;
        
        // Select the quiz in the list
        const quizItems = document.querySelectorAll('.quiz-item');
        quizItems.forEach(item => {
            item.classList.remove('selected');
            if (parseInt(item.dataset.quizId) === quizId) {
                item.classList.add('selected');
            }
        });
        
        showNotification(`Now previewing "${quiz.title}"`, 'info');
    }
    
    // Update analytics chart
    function updateAnalyticsChart(results) {
        const ctx = document.getElementById('analytics-chart').getContext('2d');
        
        if (analyticsChart) {
            analyticsChart.destroy();
        }
        
        // Prepare data for chart
        const labels = [];
        const scores = [];
        
        // Get last 7 days
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
            
            // Filter results for this date
            const dayResults = results.filter(r => {
                const resultDate = new Date(r.submittedAt).toISOString().split('T')[0];
                return resultDate === dateStr;
            });
            
            if (dayResults.length > 0) {
                const avgScore = dayResults.reduce((sum, r) => sum + r.percentage, 0) / dayResults.length;
                scores.push(avgScore);
            } else {
                scores.push(0);
            }
        }
        
        analyticsChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Average Score (%)',
                    data: scores,
                    borderColor: '#4361ee',
                    backgroundColor: 'rgba(67, 97, 238, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `Score: ${context.parsed.y.toFixed(1)}%`;
                            }
                        }
                    }
                }
            }
        });
    }
    
    // Form helper functions
    function updateCharCount() {
        const titleCount = quizTitle.value.length;
        const descCount = quizDescription.value.length;
        
        document.getElementById('title-char-count').textContent = `${titleCount}/60`;
        document.getElementById('desc-char-count').textContent = `${descCount}/200`;
    }
    
    function updatePassingScore() {
        passingScoreValue.textContent = `${passingScore.value}%`;
    }
    
    // Save result locally (fallback) - FIXED
    function saveResultLocally(resultData) {
        try {
            let localResults = JSON.parse(localStorage.getItem('quizResults') || '[]');
            resultData.id = Date.now();
            resultData.submittedAt = new Date().toISOString();
            localResults.push(resultData);
            localStorage.setItem('quizResults', JSON.stringify(localResults));
            console.log('Result saved locally:', resultData);
        } catch (error) {
            console.error('Error saving locally:', error);
        }
    }
    
    // Initialize the application
    init();
});