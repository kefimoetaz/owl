const express = require('express');
const Flashcard = require('../models/Flashcard');
const Summary = require('../models/Summary');
const StudySession = require('../models/StudySession');
const AIService = require('../services/aiService');

const router = express.Router();
const aiService = new AIService();

// POST /api/flashcards/generate/:summaryId - Generate flashcards from summary
router.post('/generate/:summaryId', async (req, res) => {
  try {
    const { summaryId } = req.params;
    
    // Get the summary
    const summary = await Summary.findById(summaryId);
    if (!summary) {
      return res.status(404).json({ error: 'Summary not found' });
    }

    // Check if flashcards already exist
    const existingFlashcards = await Flashcard.find({ summaryId });
    if (existingFlashcards.length > 0) {
      return res.json({ 
        success: true, 
        data: existingFlashcards,
        message: 'Using existing flashcards'
      });
    }

    // Generate new flashcards
    const flashcardData = aiService.generateFlashcards(summary.originalText);
    
    if (!flashcardData || flashcardData.length === 0) {
      return res.status(400).json({ 
        error: 'No flashcards could be generated from this content',
        message: 'The content may be too short or lack sufficient information for flashcard generation. Try uploading a document with more detailed content.'
      });
    }
    
    // Save flashcards to database
    const flashcards = await Promise.all(
      flashcardData.map(card => 
        new Flashcard({
          summaryId,
          question: card.question,
          answer: card.answer,
          difficulty: card.difficulty || 'medium'
        }).save()
      )
    );

    res.json({
      success: true,
      data: flashcards
    });

  } catch (error) {
    console.error('Flashcard generation error:', error);
    res.status(500).json({ 
      error: 'Failed to generate flashcards',
      details: error.message 
    });
  }
});

// GET /api/flashcards/:summaryId - Get flashcards for a summary
router.get('/:summaryId', async (req, res) => {
  try {
    const { summaryId } = req.params;
    const flashcards = await Flashcard.find({ summaryId });
    res.json({ success: true, data: flashcards });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch flashcards' });
  }
});

// POST /api/flashcards/session - Record flashcard study session
router.post('/session', async (req, res) => {
  try {
    const { summaryId, score, totalQuestions, correctAnswers, timeSpent } = req.body;

    const session = new StudySession({
      summaryId,
      type: 'flashcard',
      score,
      totalQuestions,
      correctAnswers,
      timeSpent
    });

    await session.save();
    res.json({ success: true, data: session });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save study session' });
  }
});

module.exports = router;