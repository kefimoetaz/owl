const axios = require('axios');

class AIService {
  constructor() {
    // Using Hugging Face's free inference API - no API key required!
    this.baseURL = 'https://api-inference.huggingface.co/models/facebook/bart-large-cnn';
  }

  async generateSummary(text) {
    try {
      // Validate input
      if (!text || text.trim().length < 10) {
        throw new Error('Text is too short to summarize');
      }

      // Truncate text if too long (BART has input limits)
      const maxInputLength = 1000;
      const truncatedText = text.length > maxInputLength
        ? text.substring(0, maxInputLength) + "..."
        : text;

      console.log('Attempting to generate summary using Hugging Face API...');

      // Try Hugging Face API first
      const response = await axios.post(
        this.baseURL,
        {
          inputs: truncatedText,
          parameters: {
            max_length: 200,
            min_length: 30,
            do_sample: false
          }
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 30000 // Increased timeout
        }
      );

      console.log('Hugging Face API response received');

      if (response.data && response.data[0] && response.data[0].summary_text) {
        let summary = response.data[0].summary_text;
        summary = this.formatStudySummary(summary, truncatedText);
        return summary;
      } else if (response.data && response.data.error) {
        console.log('Hugging Face API error:', response.data.error);
        throw new Error('API returned error: ' + response.data.error);
      } else {
        throw new Error('Invalid response format from API');
      }
    } catch (error) {
      console.log('Hugging Face API failed, using enhanced fallback summary:', error.message);

      // Enhanced fallback summary
      return this.createEnhancedSummary(text);
    }
  }

  formatStudySummary(summary, _originalText) {
    // Add study-focused structure to the summary
    const formattedSummary = `
📚 STUDY SUMMARY

🎯 Key Points:
${summary}

📝 Study Tips:
• Focus on the main concepts highlighted above
• Review the key terms and definitions
• Consider how these points connect to your broader learning objectives

💡 Quick Review:
This summary covers the essential information from your uploaded material. Use it as a starting point for deeper study and review.
    `.trim();

    return formattedSummary;
  }

  createEnhancedSummary(text) {
    // Enhanced extractive summary with better logic
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);

    // Get key sentences (first, middle, and important ones)
    const keyWords = ['important', 'key', 'main', 'significant', 'essential', 'critical', 'fundamental', 'primary'];
    const importantSentences = sentences.filter(s =>
      keyWords.some(word => s.toLowerCase().includes(word))
    );

    // Combine first sentences and important ones
    const selectedSentences = [
      ...sentences.slice(0, 2),
      ...importantSentences.slice(0, 2),
      ...sentences.slice(Math.floor(sentences.length / 2), Math.floor(sentences.length / 2) + 1)
    ].filter((sentence, index, arr) => arr.indexOf(sentence) === index); // Remove duplicates

    const summary = selectedSentences.slice(0, 4).join('. ') + '.';

    // Extract key terms
    const words = text.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
    const wordFreq = {};
    words.forEach(word => wordFreq[word] = (wordFreq[word] || 0) + 1);
    const keyTerms = Object.entries(wordFreq)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([word]) => word)
      .filter(word => !['this', 'that', 'with', 'from', 'they', 'have', 'been', 'will', 'were', 'said'].includes(word));

    return `
📚 STUDY SUMMARY

🎯 Key Points:
${summary}

🔑 Important Terms:
${keyTerms.slice(0, 3).map(term => `• ${term.charAt(0).toUpperCase() + term.slice(1)}`).join('\n')}

📝 Study Focus:
• Review the main concepts highlighted above
• Pay attention to the key terms and their definitions
• Consider how these ideas connect to your broader learning objectives

💡 Study Tip:
This summary extracts the most important information from your document. Use it as a foundation for deeper study and note-taking.
    `.trim();
  }

  generateFlashcards(text) {
    if (!text || text.trim().length < 50) {
      throw new Error('Text is too short to generate meaningful flashcards');
    }

    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 15);
    const flashcards = [];
    
    // If we don't have enough sentences, create basic flashcards from the text
    if (sentences.length < 3) {
      const words = text.split(/\s+/).filter(w => w.length > 3);
      if (words.length >= 10) {
        flashcards.push({
          question: "What are the main topics covered in this content?",
          answer: text.substring(0, 200) + (text.length > 200 ? "..." : ""),
          difficulty: 'easy'
        });
      }
    }
    
    // Extract key terms and create definition flashcards
    const words = text.toLowerCase().match(/\b[a-z]{3,}\b/g) || [];
    const wordFreq = {};
    words.forEach(word => wordFreq[word] = (wordFreq[word] || 0) + 1);
    
    const stopWords = ['this', 'that', 'with', 'from', 'they', 'have', 'been', 'will', 'were', 'said', 'what', 'when', 'where', 'which', 'there', 'their', 'would', 'could', 'should', 'about', 'after', 'before', 'during', 'while', 'through'];
    
    const keyTerms = Object.entries(wordFreq)
      .filter(([word, freq]) => freq >= 2 && !stopWords.includes(word) && word.length >= 4)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([word]) => word);

    // Create definition flashcards from key terms
    keyTerms.slice(0, 4).forEach(term => {
      const contextSentence = sentences.find(s => 
        s.toLowerCase().includes(term.toLowerCase()) && s.length > 30
      );
      if (contextSentence) {
        flashcards.push({
          question: `What does "${term.charAt(0).toUpperCase() + term.slice(1)}" refer to in this context?`,
          answer: contextSentence.trim(),
          difficulty: 'medium'
        });
      } else {
        // Create a basic flashcard even without perfect context
        const wordContext = text.substring(
          Math.max(0, text.toLowerCase().indexOf(term) - 50),
          Math.min(text.length, text.toLowerCase().indexOf(term) + 100)
        );
        if (wordContext.length > 20) {
          flashcards.push({
            question: `Explain the term "${term.charAt(0).toUpperCase() + term.slice(1)}"`,
            answer: wordContext.trim(),
            difficulty: 'medium'
          });
        }
      }
    });

    // Create concept flashcards from key sentences
    const conceptSentences = sentences.filter(s => 
      s.length > 30 && s.length < 300 &&
      (s.includes(' is ') || s.includes(' are ') || s.includes(' means ') || s.includes(' refers ') || s.includes(' defines '))
    );

    conceptSentences.slice(0, 3).forEach(sentence => {
      const patterns = [/\bis\b/, /\bare\b/, /\bmeans\b/, /\brefers to\b/, /\bdefines\b/];
      for (const pattern of patterns) {
        const parts = sentence.split(pattern);
        if (parts.length >= 2 && parts[0].trim().length > 5) {
          flashcards.push({
            question: `What ${parts[0].trim()}?`,
            answer: parts.slice(1).join(' ').trim(),
            difficulty: 'medium'
          });
          break;
        }
      }
    });

    // If still no flashcards, create basic ones from the content
    if (flashcards.length === 0) {
      const chunks = text.match(/.{1,150}/g) || [];
      chunks.slice(0, 3).forEach((chunk, index) => {
        flashcards.push({
          question: `What is covered in section ${index + 1} of this content?`,
          answer: chunk.trim(),
          difficulty: 'easy'
        });
      });
    }

    // Ensure we have at least one flashcard
    if (flashcards.length === 0) {
      flashcards.push({
        question: "What is the main content about?",
        answer: text.substring(0, 200) + (text.length > 200 ? "..." : ""),
        difficulty: 'easy'
      });
    }

    return flashcards.slice(0, 6); // Return max 6 flashcards
  }

  generateQuizQuestions(text) {
    if (!text || text.trim().length < 50) {
      throw new Error('Text is too short to generate meaningful quiz questions');
    }

    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 15);
    const questions = [];
    
    // Extract key facts for multiple choice questions
    const factSentences = sentences.filter(s => 
      s.length > 25 && s.length < 200 &&
      (s.includes(' is ') || s.includes(' are ') || s.includes(' was ') || s.includes(' were ') || s.includes(' has ') || s.includes(' have '))
    );

    // Create questions from fact sentences
    factSentences.slice(0, 4).forEach((sentence) => {
      const patterns = [/\bis\b/, /\bare\b/, /\bwas\b/, /\bwere\b/, /\bhas\b/, /\bhave\b/];
      
      for (const pattern of patterns) {
        const parts = sentence.split(pattern);
        if (parts.length >= 2 && parts[0].trim().length > 3) {
          const subject = parts[0].trim();
          const correctAnswer = parts.slice(1).join(' ').trim();
          
          if (correctAnswer.length > 10) {
            // Generate more realistic distractors
            const distractors = [
              "Not mentioned in the document",
              "A different concept entirely", 
              "The reverse of what is stated"
            ];

            const options = [correctAnswer, ...distractors];
            const shuffledOptions = options.sort(() => Math.random() - 0.5);
            const correctIndex = shuffledOptions.indexOf(correctAnswer);

            questions.push({
              question: `According to the text, what ${subject.toLowerCase()}?`,
              options: shuffledOptions,
              correctAnswer: correctIndex,
              explanation: `Based on the text: "${sentence.trim()}"`
            });
            break;
          }
        }
      }
    });

    // Create true/false questions from key statements
    const statements = sentences.filter(s => s.length > 30 && s.length < 150);
    statements.slice(0, 2).forEach(statement => {
      questions.push({
        question: `True or False: ${statement.trim()}`,
        options: ["True", "False"],
        correctAnswer: 0, // Always true since it's from the text
        explanation: `This statement appears directly in the source text.`
      });
    });

    // Create fill-in-the-blank questions
    const keyWords = text.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
    const wordFreq = {};
    keyWords.forEach(word => wordFreq[word] = (wordFreq[word] || 0) + 1);
    
    const importantWords = Object.entries(wordFreq)
      .filter(([word, freq]) => freq >= 2 && word.length >= 4)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([word]) => word);

    importantWords.slice(0, 2).forEach(word => {
      const sentenceWithWord = sentences.find(s => 
        s.toLowerCase().includes(word) && s.length > 30 && s.length < 120
      );
      
      if (sentenceWithWord) {
        const blankedSentence = sentenceWithWord.replace(
          new RegExp(`\\b${word}\\b`, 'gi'), 
          '______'
        );
        
        const distractors = importantWords
          .filter(w => w !== word)
          .slice(0, 3)
          .map(w => w.charAt(0).toUpperCase() + w.slice(1));
        
        const correctAnswer = word.charAt(0).toUpperCase() + word.slice(1);
        const options = [correctAnswer, ...distractors];
        const shuffledOptions = options.sort(() => Math.random() - 0.5);
        const correctIndex = shuffledOptions.indexOf(correctAnswer);

        questions.push({
          question: `Fill in the blank: ${blankedSentence}`,
          options: shuffledOptions,
          correctAnswer: correctIndex,
          explanation: `The correct word is "${correctAnswer}" as it appears in the original text.`
        });
      }
    });

    // If no questions generated, create basic comprehension questions
    if (questions.length === 0) {
      const chunks = text.match(/.{1,200}/g) || [];
      chunks.slice(0, 2).forEach((chunk, index) => {
        questions.push({
          question: `What is the main idea of section ${index + 1}?`,
          options: [
            chunk.substring(0, 50) + "...",
            "Something completely different",
            "Not mentioned in the text",
            "The opposite concept"
          ],
          correctAnswer: 0,
          explanation: `This information comes directly from the source material.`
        });
      });
    }

    // Ensure we have at least one question
    if (questions.length === 0) {
      questions.push({
        question: "What is this content primarily about?",
        options: [
          text.substring(0, 60) + "...",
          "A completely different topic",
          "Not specified in the text",
          "Multiple unrelated subjects"
        ],
        correctAnswer: 0,
        explanation: "This represents the main content of the uploaded material."
      });
    }

    return questions.slice(0, 5); // Return max 5 questions
  }
}

module.exports = AIService;