import { useState } from 'react';
import Head from 'next/head';
import FileUpload from '../components/FileUpload';
import SummaryDisplay from '../components/SummaryDisplay';
import Header from '../components/Header';

export default function Home() {
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSummaryGenerated = (summaryData) => {
    setSummary(summaryData);
    setIsLoading(false);
  };

  const handleLoadingStart = () => {
    setIsLoading(true);
    setSummary(null);
  };

  const handleReset = () => {
    setSummary(null);
    setIsLoading(false);
  };

  return (
    <>
      <Head>
        <title>OwlMind - AI Study Assistant</title>
        <meta name="description" content="Upload documents and get AI-powered summaries" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Header />
        
        <main className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                Welcome to OwlMind
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                Upload your study materials and get AI-powered summaries instantly
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-semibold text-gray-800 mb-6">
                  Upload Document
                </h2>
                <FileUpload 
                  onSummaryGenerated={handleSummaryGenerated}
                  onLoadingStart={handleLoadingStart}
                  isLoading={isLoading}
                />
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-semibold text-gray-800">
                    Summary
                  </h2>
                  {summary && (
                    <button
                      onClick={handleReset}
                      className="btn-secondary text-sm"
                    >
                      New Summary
                    </button>
                  )}
                </div>
                <SummaryDisplay 
                  summary={summary} 
                  isLoading={isLoading}
                />
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}