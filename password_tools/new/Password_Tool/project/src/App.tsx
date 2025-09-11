import React, { useState } from 'react';
import { Shield, Download, Eye, EyeOff, User, Calendar, Heart, Zap } from 'lucide-react';
import PasswordAnalyzer from './components/PasswordAnalyzer';
import WordlistGenerator from './components/WordlistGenerator';

function App() {
  const [activeTab, setActiveTab] = useState<'analyze' | 'generate'>('analyze');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center items-center mb-4">
            <Shield className="w-12 h-12 text-blue-400 mr-3" />
            <h1 className="text-4xl font-bold text-white">SecurePass Analyzer</h1>
          </div>
          <p className="text-slate-300 text-lg">
            Advanced Password Strength Analysis & Custom Wordlist Generation
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-slate-800 rounded-lg p-1 flex">
            <button
              onClick={() => setActiveTab('analyze')}
              className={`px-6 py-3 rounded-md font-medium transition-all duration-200 flex items-center ${
                activeTab === 'analyze'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              <Shield className="w-5 h-5 mr-2" />
              Password Analysis
            </button>
            <button
              onClick={() => setActiveTab('generate')}
              className={`px-6 py-3 rounded-md font-medium transition-all duration-200 flex items-center ${
                activeTab === 'generate'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              <Zap className="w-5 h-5 mr-2" />
              Wordlist Generator
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-4xl mx-auto">
          {activeTab === 'analyze' ? <PasswordAnalyzer /> : <WordlistGenerator />}
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-slate-500">
          <p>Built for security professionals and ethical testing purposes only.</p>
        </footer>
      </div>
    </div>
  );
}

export default App;