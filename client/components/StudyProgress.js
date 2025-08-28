import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export default function StudyProgress({ summaryId }) {
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (summaryId) {
      fetchStudySessions();
    }
  }, [summaryId]);

  const fetchStudySessions = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/quizzes/sessions/${summaryId}`);
      if (response.data.success) {
        setSessions(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch study sessions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📊 Study Progress</h3>
        <p className="text-gray-600">No study sessions yet. Try the flashcards or quiz to start tracking your progress!</p>
      </div>
    );
  }

  const averageScore = sessions.reduce((sum, session) => sum + session.score, 0) / sessions.length;
  const totalTimeSpent = sessions.reduce((sum, session) => sum + session.timeSpent, 0);
  const flashcardSessions = sessions.filter(s => s.type === 'flashcard');
  const quizSessions = sessions.filter(s => s.type === 'quiz');

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">📊 Study Progress</h3>
      
      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">{Math.round(averageScore)}%</div>
          <div className="text-sm text-gray-600">Avg Score</div>
        </div>
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-600">{sessions.length}</div>
          <div className="text-sm text-gray-600">Sessions</div>
        </div>
        <div className="text-center p-3 bg-purple-50 rounded-lg">
          <div className="text-2xl font-bold text-purple-600">{formatTime(totalTimeSpent)}</div>
          <div className="text-sm text-gray-600">Time Spent</div>
        </div>
        <div className="text-center p-3 bg-orange-50 rounded-lg">
          <div className="text-2xl font-bold text-orange-600">
            {sessions.length > 0 ? Math.round(sessions[sessions.length - 1].score) : 0}%
          </div>
          <div className="text-sm text-gray-600">Latest Score</div>
        </div>
      </div>

      {/* Recent Sessions */}
      <div>
        <h4 className="font-medium text-gray-900 mb-3">Recent Sessions</h4>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {sessions.slice(0, 5).map((session, index) => (
            <div key={session._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm ${
                  session.type === 'flashcard' ? 'bg-blue-500' : 'bg-green-500'
                }`}>
                  {session.type === 'flashcard' ? '🃏' : '🧠'}
                </div>
                <div>
                  <div className="font-medium text-gray-900">
                    {session.type === 'flashcard' ? 'Flashcards' : 'Quiz'}
                  </div>
                  <div className="text-sm text-gray-600">
                    {new Date(session.completedAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className={`font-medium ${
                  session.score >= 80 ? 'text-green-600' : 
                  session.score >= 60 ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  {session.score}%
                </div>
                <div className="text-sm text-gray-600">
                  {session.correctAnswers}/{session.totalQuestions}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Study Streak */}
      {sessions.length >= 3 && (
        <div className="mt-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">🔥</span>
            <div>
              <div className="font-medium text-gray-900">Great progress!</div>
              <div className="text-sm text-gray-600">
                You've completed {sessions.length} study sessions. Keep it up!
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}