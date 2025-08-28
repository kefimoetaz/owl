const express = require('express');
const Quiz = require('../models/Quiz');
const Summary = require('../models/Summary');
const StudySession = require('../models/StudySession');
const AIService = require('../services/aiService');

const router = express.Router();
const aiService = new AIService();

// POST /api/quizzes/generate/:summaryId - Generate quiz from summary
router.post('/generate/:summaryId', async (req, res) => {
  try {
    const { summaryId } = req.params;
    
    // Get the summary
    const summary = await Summary.findById(summaryId);
    if (!summary) {
      return res.status(404).json({ error: 'Summary not found' });
    }

    // Check if quiz already exists
    const existingQuiz = await Quiz.findOne({ summaryId });
    if (existingQuiz) {
      return res.json({ 
        success: true, 
        data: existingQuiz,
        message: 'Using existing quiz'
      });
    }

    // Generate new quiz
    const questions = aiService.generateQuizQuestions(summary.originalText);
    
    if (!questions || questions.length === 0) {
      return res.status(400).json({ 
        error: 'No quiz questions could be generated from this content',
        message: 'The content may be too short or lack sufficient information for quiz generation. Try uploading a document with more detailed content.'
      });
    }
    
    const quiz = new Quiz({
      summaryId,
      title: `Quiz: ${summary.fileName}`,
      questions
    });

    await quiz.save();

    res.json({
      success: true,
      data: quiz
    });

  } catch (error) {
    console.error('Quiz generation error:', error);
    res.status(500).json({ 
      error: 'Failed to generate quiz',
      details: error.message 
    });
  }
});

// GET /api/quizzes/:summaryId - Get quiz for a summary
router.get('/:summaryId', async (req, res) => {
  try {
    const { summaryId } = req.params;
    const quiz = await Quiz.findOne({ summaryId });
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    res.json({ success: true, data: quiz });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch quiz' });
  }
});

// POST /api/quizzes/session - Record quiz session
router.post('/session', async (req, res) => {
  try {
    const { summaryId, score, totalQuestions, correctAnswers, timeSpent } = req.body;

    const session = new StudySession({
      summaryId,
      type: 'quiz',
      score,
      totalQuestions,
      correctAnswers,
      timeSpent
    });

    await session.save();
    res.json({ success: true, data: session });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save quiz session' });
  }
});

// GET /api/quizzes/sessions/:summaryId - Get study sessions for a summary
router.get('/sessions/:summaryId', async (req, res) => {
  try {
    const { summaryId } = req.params;
    const sessions = await StudySession.find({ summaryId }).sort({ completedAt: -1 });
    res.json({ success: true, data: sessions });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch study sessions' });
  }
});

module.exports = router;