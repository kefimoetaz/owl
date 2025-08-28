import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export default function FlashcardViewer({ summaryId, onClose }) {
  const [flashcards, setFlashcards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [studyStats, setStudyStats] = useState({
    correct: 0,
    total: 0,
    startTime: Date.now()
  });

  useEffect(() => {
    generateFlashcards();
  }, [summaryId]);

  const generateFlashcards = async () => {
    try {
      setIsLoading(true);
      const response = await axios.post(`${API_BASE_URL}/flashcards/generate/${summaryId}`);
      if (response.data.success) {
        setFlashcards(response.data.data);
      }
    } catch (error) {
      console.error('Failed to generate flashcards:', error);
      setFlashcards([]); // Ensure empty array to show error message
    } finally {
      setIsLoading(false);
    }
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNext = () => {
    if (currentIndex < flashcards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsFlipped(false);
    } else {
      // End of flashcards - save session
      saveStudySession();
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setIsFlipped(false);
    }
  };

  const handleKnowIt = () => {
    setStudyStats(prev => ({
      ...prev,
      correct: prev.correct + 1,
      total: prev.total + 1
    }));
    handleNext();
  };

  const handleDontKnow = () => {
    setStudyStats(prev => ({
      ...prev,
      total: prev.total + 1
    }));
    handleNext();
  };

  const saveStudySession = async () => {
    try {
      const timeSpent = Math.floor((Date.now() - studyStats.startTime) / 1000);
      const score = Math.round((studyStats.correct / studyStats.total) * 100);
      
      await axios.post(`${API_BASE_URL}/flashcards/session`, {
        summaryId,
        score,
        totalQuestions: flashcards.length,
        correctAnswers: studyStats.correct,
        timeSpent
      });
      
      alert(`Study session complete! Score: ${score}%`);
      onClose();
    } catch (error) {
      console.error('Failed to save study session:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="card p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="relative mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-wisdom-400 to-wisdom-500 rounded-3xl flex items-center justify-center mx-auto animate-pulse-soft">
                <span className="text-white text-2xl">🃏</span>
              </div>
              <div className="absolute -inset-2 bg-gradient-to-r from-wisdom-400 to-teal-400 rounded-3xl opacity-20 animate-ping"></div>
            </div>
            <p className="text-lg font-display font-semibold text-midnight-800 mb-2">
              Generating Flashcards
            </p>
            <p className="text-midnight-500">
              AI is creating study cards from your content...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (flashcards.length === 0) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="card p-8 max-w-lg w-full mx-4">
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-wisdom-100 to-wisdom-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-wisdom-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-xl font-display font-bold text-midnight-800 mb-3">
              No Flashcards Available
            </h3>
            <p className="text-midnight-600 mb-6 leading-relaxed">
              The content may be too short or lack sufficient information for flashcard generation. 
              Try uploading a document with more detailed content, definitions, or key concepts.
            </p>
            <div className="notification-warning mb-6">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-wisdom-500 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-sm">💡</span>
                </div>
                <div>
                  <p className="font-semibold mb-1">Pro Tip</p>
                  <p className="text-sm">Documents with clear definitions, explanations, and factual information work best for flashcard generation.</p>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="btn-primary">
              <span className="flex items-center space-x-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span>Close</span>
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentCard = flashcards[currentIndex];
  const progress = ((currentIndex + 1) / flashcards.length) * 100;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Flashcards</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Card {currentIndex + 1} of {flashcards.length}</span>
            <span>Score: {studyStats.total > 0 ? Math.round((studyStats.correct / studyStats.total) * 100) : 0}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-primary-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Flashcard */}
        <div className="mb-8">
          <div 
            className={`bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl p-8 min-h-[300px] flex items-center justify-center cursor-pointer transition-all duration-300 transform hover:scale-105 ${
              isFlipped ? 'from-green-50 to-emerald-100' : ''
            }`}
            onClick={handleFlip}
          >
            <div className="text-center">
              <div className="text-sm text-gray-500 mb-4">
                {isFlipped ? 'Answer' : 'Question'} - Click to flip
              </div>
              <div className="text-lg font-medium text-gray-900">
                {isFlipped ? currentCard.answer : currentCard.question}
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-between items-center">
          <button
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          {isFlipped && (
            <div className="flex space-x-3">
              <button
                onClick={handleDontKnow}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Don't Know
              </button>
              <button
                onClick={handleKnowIt}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Know It!
              </button>
            </div>
          )}

          <button
            onClick={handleNext}
            className="btn-primary"
          >
            {currentIndex === flashcards.length - 1 ? 'Finish' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}