const express = require('express');
const multer = require('multer');
const PDFService = require('../services/pdfService');
const AIService = require('../services/aiService');
const CloudinaryService = require('../services/cloudinaryService');
const Summary = require('../models/Summary');

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.mimetype === 'text/plain') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and text files are allowed'), false);
    }
  }
});

// Initialize services
const aiService = new AIService();
const cloudinaryService = new CloudinaryService();

// POST /api/summary/upload - Upload and summarize file
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { originalname, buffer, mimetype } = req.file;
    let extractedText = '';

    // Extract text based on file type
    if (mimetype === 'application/pdf') {
      extractedText = await PDFService.extractText(buffer);
    } else if (mimetype === 'text/plain') {
      extractedText = buffer.toString('utf-8');
    }

    if (!extractedText.trim()) {
      return res.status(400).json({ error: 'No text could be extracted from the file' });
    }

    // Generate summary using AI
    const summary = await aiService.generateSummary(extractedText);

    // Upload file to Cloudinary (optional - skip if not configured)
    let fileUrl = null;
    const hasCloudinaryConfig = process.env.CLOUDINARY_CLOUD_NAME && 
                               process.env.CLOUDINARY_API_KEY && 
                               process.env.CLOUDINARY_API_SECRET &&
                               process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name';
    
    if (hasCloudinaryConfig) {
      try {
        const uploadResult = await cloudinaryService.uploadFile(buffer, originalname);
        fileUrl = uploadResult.secure_url;
      } catch (uploadError) {
        console.warn('File upload to Cloudinary failed:', uploadError.message);
      }
    }

    // Save to database
    const summaryDoc = new Summary({
      fileName: originalname,
      originalText: extractedText,
      summary: summary,
      fileUrl: fileUrl
    });

    await summaryDoc.save();

    res.json({
      success: true,
      data: {
        id: summaryDoc._id,
        fileName: originalname,
        summary: summary,
        fileUrl: fileUrl,
        createdAt: summaryDoc.createdAt
      }
    });

  } catch (error) {
    console.error('Summary generation error:', error);
    res.status(500).json({ 
      error: 'Failed to process file and generate summary',
      details: error.message 
    });
  }
});

// GET /api/summary/:id - Get summary by ID
router.get('/:id', async (req, res) => {
  try {
    const summary = await Summary.findById(req.params.id);
    if (!summary) {
      return res.status(404).json({ error: 'Summary not found' });
    }
    res.json({ success: true, data: summary });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

// GET /api/summary - Get all summaries
router.get('/', async (req, res) => {
  try {
    const summaries = await Summary.find()
      .select('fileName summary createdAt')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, data: summaries });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch summaries' });
  }
});

module.exports = router;