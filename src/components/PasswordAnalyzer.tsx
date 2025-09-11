import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Shield, AlertTriangle, CheckCircle, XCircle, Info } from 'lucide-react';

interface PasswordAnalysis {
  score: number;
  strength: string;
  entropy: number;
  feedback: string[];
  patterns: string[];
  estimatedCrackTime: string;
  color: string;
}

const PasswordAnalyzer: React.FC = () => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [analysis, setAnalysis] = useState<PasswordAnalysis | null>(null);

  const analyzePassword = (pwd: string): PasswordAnalysis => {
    if (!pwd) {
      return {
        score: 0,
        strength: 'No Password',
        entropy: 0,
        feedback: [],
        patterns: [],
        estimatedCrackTime: 'N/A',
        color: 'text-slate-400'
      };
    }

    let score = 0;
    const feedback: string[] = [];
    const patterns: string[] = [];

    // Length analysis
    if (pwd.length >= 12) score += 25;
    else if (pwd.length >= 8) score += 15;
    else if (pwd.length >= 6) score += 10;
    else feedback.push('Password should be at least 8 characters long');

    // Character variety
    const hasLower = /[a-z]/.test(pwd);
    const hasUpper = /[A-Z]/.test(pwd);
    const hasNumbers = /[0-9]/.test(pwd);
    const hasSpecial = /[^A-Za-z0-9]/.test(pwd);

    if (hasLower) score += 15;
    else feedback.push('Add lowercase letters');
    
    if (hasUpper) score += 15;
    else feedback.push('Add uppercase letters');
    
    if (hasNumbers) score += 15;
    else feedback.push('Add numbers');
    
    if (hasSpecial) score += 20;
    else feedback.push('Add special characters (!@#$%^&*)');

    // Pattern detection
    if (/(.)\1{2,}/.test(pwd)) {
      patterns.push('Repeated characters detected');
      score -= 10;
    }

    if (/123|abc|qwe|password|admin/i.test(pwd)) {
      patterns.push('Common patterns detected');
      score -= 15;
    }

    if (/^\d+$/.test(pwd)) {
      patterns.push('Numbers only');
      score -= 20;
    }

    if (/^[a-zA-Z]+$/.test(pwd)) {
      patterns.push('Letters only');
      score -= 15;
    }

    // Calculate entropy
    const charset = 
      (hasLower ? 26 : 0) + 
      (hasUpper ? 26 : 0) + 
      (hasNumbers ? 10 : 0) + 
      (hasSpecial ? 32 : 0);
    
    const entropy = pwd.length * Math.log2(charset);

    // Estimate crack time
    const combinations = Math.pow(charset, pwd.length);
    const secondsToGuess = combinations / (2 * 1000000000); // 1 billion guesses per second
    let crackTime = 'Less than a second';
    
    if (secondsToGuess > 31536000) {
      crackTime = `${Math.floor(secondsToGuess / 31536000)} years`;
    } else if (secondsToGuess > 86400) {
      crackTime = `${Math.floor(secondsToGuess / 86400)} days`;
    } else if (secondsToGuess > 3600) {
      crackTime = `${Math.floor(secondsToGuess / 3600)} hours`;
    } else if (secondsToGuess > 60) {
      crackTime = `${Math.floor(secondsToGuess / 60)} minutes`;
    } else if (secondsToGuess > 1) {
      crackTime = `${Math.floor(secondsToGuess)} seconds`;
    }

    // Determine strength and color
    let strength: string;
    let color: string;
    
    if (score >= 80) {
      strength = 'Very Strong';
      color = 'text-green-400';
    } else if (score >= 60) {
      strength = 'Strong';
      color = 'text-blue-400';
    } else if (score >= 40) {
      strength = 'Moderate';
      color = 'text-yellow-400';
    } else if (score >= 20) {
      strength = 'Weak';
      color = 'text-orange-400';
    } else {
      strength = 'Very Weak';
      color = 'text-red-400';
    }

    return {
      score: Math.min(score, 100),
      strength,
      entropy,
      feedback,
      patterns,
      estimatedCrackTime: crackTime,
      color
    };
  };

  useEffect(() => {
    setAnalysis(analyzePassword(password));
  }, [password]);

  const getStrengthIcon = () => {
    if (!analysis) return <Shield className="w-6 h-6" />;
    
    if (analysis.score >= 80) return <CheckCircle className="w-6 h-6 text-green-400" />;
    if (analysis.score >= 60) return <Shield className="w-6 h-6 text-blue-400" />;
    if (analysis.score >= 40) return <AlertTriangle className="w-6 h-6 text-yellow-400" />;
    return <XCircle className="w-6 h-6 text-red-400" />;
  };

  return (
    <div className="space-y-6">
      {/* Password Input */}
      <div className="bg-slate-800 rounded-lg p-6 shadow-xl">
        <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
          <Shield className="w-6 h-6 mr-2 text-blue-400" />
          Password Analysis
        </h2>
        
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password to analyze..."
            className="w-full px-4 py-3 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 focus:outline-none transition-all duration-200 pr-12"
          />
          <button
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Analysis Results */}
      {analysis && password && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Strength Overview */}
          <div className="bg-slate-800 rounded-lg p-6 shadow-xl">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
              {getStrengthIcon()}
              <span className="ml-2">Password Strength</span>
            </h3>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-300">Overall Score</span>
                  <span className={`font-bold ${analysis.color}`}>
                    {analysis.strength} ({analysis.score}/100)
                  </span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all duration-500 ${
                      analysis.score >= 80 ? 'bg-green-400' :
                      analysis.score >= 60 ? 'bg-blue-400' :
                      analysis.score >= 40 ? 'bg-yellow-400' :
                      analysis.score >= 20 ? 'bg-orange-400' : 'bg-red-400'
                    }`}
                    style={{ width: `${analysis.score}%` }}
                  ></div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-400">Entropy:</span>
                  <span className="text-white ml-2">{analysis.entropy.toFixed(1)} bits</span>
                </div>
                <div>
                  <span className="text-slate-400">Length:</span>
                  <span className="text-white ml-2">{password.length} chars</span>
                </div>
              </div>

              <div>
                <span className="text-slate-400">Estimated crack time:</span>
                <div className={`font-semibold mt-1 ${analysis.color}`}>
                  {analysis.estimatedCrackTime}
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-slate-800 rounded-lg p-6 shadow-xl">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
              <Info className="w-6 h-6 mr-2 text-blue-400" />
              Recommendations
            </h3>
            
            <div className="space-y-4">
              {analysis.feedback.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-slate-300 mb-2">Improvements:</h4>
                  <ul className="space-y-1">
                    {analysis.feedback.map((item, index) => (
                      <li key={index} className="text-sm text-yellow-400 flex items-start">
                        <span className="w-1 h-1 bg-yellow-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.patterns.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-slate-300 mb-2">Security Concerns:</h4>
                  <ul className="space-y-1">
                    {analysis.patterns.map((pattern, index) => (
                      <li key={index} className="text-sm text-red-400 flex items-start">
                        <span className="w-1 h-1 bg-red-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                        {pattern}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.feedback.length === 0 && analysis.patterns.length === 0 && (
                <div className="text-green-400 text-sm">
                  <CheckCircle className="w-4 h-4 inline mr-2" />
                  Your password follows security best practices!
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Security Tips */}
      <div className="bg-slate-800 rounded-lg p-6 shadow-xl">
        <h3 className="text-xl font-semibold text-white mb-4">Password Security Tips</h3>
        <div className="grid md:grid-cols-2 gap-4 text-sm text-slate-300">
          <ul className="space-y-2">
            <li>• Use at least 12 characters</li>
            <li>• Mix uppercase and lowercase letters</li>
            <li>• Include numbers and special characters</li>
            <li>• Avoid common words and patterns</li>
          </ul>
          <ul className="space-y-2">
            <li>• Don't reuse passwords across sites</li>
            <li>• Use a password manager</li>
            <li>• Enable two-factor authentication</li>
            <li>• Update passwords regularly</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PasswordAnalyzer;