import { useState } from 'react';
import FlashcardViewer from './FlashcardViewer';
import QuizViewer from './QuizViewer';

export default function SummaryDisplay({ summary, isLoading }) {
  const [showFlashcards, setShowFlashcards] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-6">
        <div className="relative">
          <div className="w-20 h-20 bg-gradient-to-br from-teal-400 to-teal-600 rounded-3xl flex items-center justify-center animate-pulse-soft">
            <span className="text-white text-3xl">🦉</span>
          </div>
          <div className="absolute -inset-2 bg-gradient-to-r from-teal-400 to-wisdom-400 rounded-3xl opacity-20 animate-ping"></div>
        </div>
        <div className="text-center">
          <p className="text-lg font-display font-semibold text-midnight-800 mb-2">
            AI is analyzing your document
          </p>
          <p className="text-midnight-500">
            Extracting key concepts and generating insights...
          </p>
        </div>
        <div className="w-64 progress-bar">
          <div className="progress-fill animate-pulse" style={{ width: '60%' }}></div>
        </div>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mb-6 owl-float">
          <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 className="text-xl font-display font-semibold text-midnight-800 mb-3">
          Ready to Transform Your Learning
        </h3>
        <p className="text-midnight-500 max-w-sm">
          Upload a document to generate AI-powered summaries, flashcards, and quizzes
        </p>
        <div className="mt-6 flex items-center space-x-2 text-sm text-midnight-400">
          <span>✨</span>
          <span>Powered by advanced AI</span>
        </div>
      </div>
    );
  }

  const formatSummary = (text) => {
    // Split by double newlines to create paragraphs
    const paragraphs = text.split('\n\n').filter(p => p.trim());
    
    return paragraphs.map((paragraph, index) => {
      // Check if it's a bullet point or numbered list
      if (paragraph.includes('•') || paragraph.includes('-') || /^\d+\./.test(paragraph)) {
        const items = paragraph.split('\n').filter(item => item.trim());
        return (
          <ul key={index} className="list-disc list-inside space-y-1 mb-4">
            {items.map((item, itemIndex) => (
              <li key={itemIndex} className="text-gray-700">
                {item.replace(/^[•\-\d+\.]\s*/, '')}
              </li>
            ))}
          </ul>
        );
      }
      
      // Check if it's a heading (starts with #, **, or is all caps)
      if (paragraph.startsWith('#') || paragraph.startsWith('**') || paragraph === paragraph.toUpperCase()) {
        return (
          <h3 key={index} className="text-lg font-semibold text-gray-900 mb-3 mt-6">
            {paragraph.replace(/^#+\s*|\*\*/g, '')}
          </h3>
        );
      }
      
      // Regular paragraph
      return (
        <p key={index} className="text-gray-700 mb-4 leading-relaxed">
          {paragraph}
        </p>
      );
    });
  };

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <div className="border-b pb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900">
            Summary for: {summary.fileName}
          </h3>
          <span className="text-sm text-gray-500">
            {new Date(summary.createdAt).toLocaleDateString()}
          </span>
        </div>
        
        {summary.fileUrl && (
          <a
            href={summary.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-600 hover:text-primary-700 text-sm underline"
          >
            View Original File
          </a>
        )}
      </div>

      {/* Summary Content */}
      <div className="prose prose-sm max-w-none">
        {formatSummary(summary.summary)}
      </div>

      {/* Interactive Study Tools */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📚 Interactive Study Tools</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setShowFlashcards(true)}
            className="flex items-center justify-center space-x-2 bg-white hover:bg-gray-50 border-2 border-blue-200 hover:border-blue-300 rounded-lg p-4 transition-all"
          >
            <span className="text-2xl">🃏</span>
            <div className="text-left">
              <div className="font-medium text-gray-900">Flashcards</div>
              <div className="text-sm text-gray-600">Test your knowledge</div>
            </div>
          </button>
          
          <button
            onClick={() => setShowQuiz(true)}
            className="flex items-center justify-center space-x-2 bg-white hover:bg-gray-50 border-2 border-green-200 hover:border-green-300 rounded-lg p-4 transition-all"
          >
            <span className="text-2xl">🧠</span>
            <div className="text-left">
              <div className="font-medium text-gray-900">Quiz</div>
              <div className="text-sm text-gray-600">Timed challenge</div>
            </div>
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 pt-4 border-t">
        <button
          onClick={() => navigator.clipboard.writeText(summary.summary)}
          className="btn-secondary text-sm"
        >
          Copy Summary
        </button>
        
        <button
          onClick={() => {
            const element = document.createElement('a');
            const file = new Blob([summary.summary], { type: 'text/plain' });
            element.href = URL.createObjectURL(file);
            element.download = `${summary.fileName}_summary.txt`;
            document.body.appendChild(element);
            element.click();
            document.body.removeChild(element);
          }}
          className="btn-secondary text-sm"
        >
          Download Summary
        </button>
      </div>

      {/* Modals */}
      {showFlashcards && (
        <FlashcardViewer 
          summaryId={summary.id} 
          onClose={() => setShowFlashcards(false)} 
        />
      )}
      
      {showQuiz && (
        <QuizViewer 
          summaryId={summary.id} 
          onClose={() => setShowQuiz(false)} 
        />
      )}
    </div>
  );
}