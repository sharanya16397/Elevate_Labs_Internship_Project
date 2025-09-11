import React, { useState } from 'react';
import { Download, User, Calendar, Heart, Plus, Trash2, Zap, FileText } from 'lucide-react';

interface PersonalInfo {
  names: string[];
  dates: string[];
  pets: string[];
  interests: string[];
  locations: string[];
}

const WordlistGenerator: React.FC = () => {
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>({
    names: [''],
    dates: [''],
    pets: [''],
    interests: [''],
    locations: ['']
  });
  
  const [generatedWords, setGeneratedWords] = useState<string[]>([]);
  const [includeYears, setIncludeYears] = useState(true);
  const [includeLeetSpeak, setIncludeLeetSpeak] = useState(true);
  const [includeCommonSuffixes, setIncludeCommonSuffixes] = useState(true);
  const [minLength, setMinLength] = useState(4);
  const [maxLength, setMaxLength] = useState(20);

  const addField = (category: keyof PersonalInfo) => {
    setPersonalInfo(prev => ({
      ...prev,
      [category]: [...prev[category], '']
    }));
  };

  const removeField = (category: keyof PersonalInfo, index: number) => {
    setPersonalInfo(prev => ({
      ...prev,
      [category]: prev[category].filter((_, i) => i !== index)
    }));
  };

  const updateField = (category: keyof PersonalInfo, index: number, value: string) => {
    setPersonalInfo(prev => ({
      ...prev,
      [category]: prev[category].map((item, i) => i === index ? value : item)
    }));
  };

  const leetSpeakTransform = (word: string): string[] => {
    const transformations: { [key: string]: string[] } = {
      'a': ['@', '4'],
      'e': ['3'],
      'i': ['1', '!'],
      'o': ['0'],
      's': ['5', '$'],
      't': ['7'],
      'l': ['1'],
      'g': ['9'],
      'b': ['6']
    };

    const results = [word];
    
    // Simple transformations
    Object.entries(transformations).forEach(([char, replacements]) => {
      replacements.forEach(replacement => {
        results.push(word.replace(new RegExp(char, 'gi'), replacement));
      });
    });

    return results;
  };

  const generateYearVariations = (baseWord: string): string[] => {
    const currentYear = new Date().getFullYear();
    const years = [];
    
    // Add current year and surrounding years
    for (let i = currentYear - 10; i <= currentYear + 2; i++) {
      years.push(i.toString());
      years.push(i.toString().slice(-2)); // Last 2 digits
    }

    const variations = [];
    years.forEach(year => {
      variations.push(baseWord + year);
      variations.push(year + baseWord);
    });

    return variations;
  };

  const generateCommonSuffixes = (baseWord: string): string[] => {
    const suffixes = [
      '!', '!!', '!!!', '?', '??',
      '123', '1234', '12345',
      '01', '02', '03', '04', '05', '06', '07', '08', '09', '10',
      'password', 'pass', 'pwd',
      'admin', 'user', 'guest',
      'test', 'temp', 'demo'
    ];

    const prefixes = [
      'my', 'the', 'new', 'old', 'super', 'best', 'good', 'bad'
    ];

    const variations = [];
    
    suffixes.forEach(suffix => {
      variations.push(baseWord + suffix);
    });

    prefixes.forEach(prefix => {
      variations.push(prefix + baseWord);
    });

    return variations;
  };

  const generateWordlist = () => {
    const baseWords: string[] = [];
    
    // Collect all non-empty inputs
    Object.values(personalInfo).forEach(category => {
      category.forEach(item => {
        if (item.trim()) {
          baseWords.push(item.trim().toLowerCase());
          // Add capitalized version
          baseWords.push(item.trim().charAt(0).toUpperCase() + item.trim().slice(1).toLowerCase());
          // Add all uppercase
          baseWords.push(item.trim().toUpperCase());
        }
      });
    });

    let allWords = [...baseWords];

    // Apply transformations
    baseWords.forEach(word => {
      if (includeYears) {
        allWords.push(...generateYearVariations(word));
      }
      
      if (includeLeetSpeak) {
        allWords.push(...leetSpeakTransform(word));
      }
      
      if (includeCommonSuffixes) {
        allWords.push(...generateCommonSuffixes(word));
      }
    });

    // Generate combinations of base words
    for (let i = 0; i < baseWords.length; i++) {
      for (let j = i + 1; j < baseWords.length; j++) {
        allWords.push(baseWords[i] + baseWords[j]);
        allWords.push(baseWords[j] + baseWords[i]);
      }
    }

    // Filter by length and remove duplicates
    const filteredWords = [...new Set(allWords)]
      .filter(word => word.length >= minLength && word.length <= maxLength)
      .sort();

    setGeneratedWords(filteredWords);
  };

  const exportWordlist = () => {
    if (generatedWords.length === 0) return;

    const content = generatedWords.join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'custom_wordlist.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const renderInputSection = (title: string, category: keyof PersonalInfo, icon: React.ReactNode, placeholder: string) => (
    <div className="bg-slate-700 rounded-lg p-4">
      <h4 className="text-white font-medium mb-3 flex items-center">
        {icon}
        <span className="ml-2">{title}</span>
      </h4>
      {personalInfo[category].map((item, index) => (
        <div key={index} className="flex items-center mb-2">
          <input
            type="text"
            value={item}
            onChange={(e) => updateField(category, index, e.target.value)}
            placeholder={placeholder}
            className="flex-1 px-3 py-2 bg-slate-600 text-white rounded border border-slate-500 focus:border-blue-400 focus:outline-none text-sm"
          />
          {personalInfo[category].length > 1 && (
            <button
              onClick={() => removeField(category, index)}
              className="ml-2 p-2 text-red-400 hover:text-red-300 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      ))}
      <button
        onClick={() => addField(category)}
        className="mt-2 flex items-center text-blue-400 hover:text-blue-300 transition-colors text-sm"
      >
        <Plus className="w-4 h-4 mr-1" />
        Add {title.toLowerCase().slice(0, -1)}
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-800 rounded-lg p-6 shadow-xl">
        <h2 className="text-2xl font-bold text-white mb-2 flex items-center">
          <Zap className="w-6 h-6 mr-2 text-blue-400" />
          Custom Wordlist Generator
        </h2>
        <p className="text-slate-300">
          Generate targeted wordlists based on personal information for security testing.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Input Section */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-800 rounded-lg p-6 shadow-xl">
            <h3 className="text-xl font-semibold text-white mb-4">Personal Information</h3>
            
            <div className="grid md:grid-cols-2 gap-4">
              {renderInputSection("Names", "names", <User className="w-4 h-4 text-blue-400" />, "Enter names...")}
              {renderInputSection("Dates", "dates", <Calendar className="w-4 h-4 text-green-400" />, "YYYY-MM-DD, birthdays...")}
              {renderInputSection("Pets", "pets", <Heart className="w-4 h-4 text-pink-400" />, "Pet names...")}
              {renderInputSection("Interests", "interests", <Zap className="w-4 h-4 text-yellow-400" />, "Hobbies, sports...")}
              {renderInputSection("Locations", "locations", <FileText className="w-4 h-4 text-purple-400" />, "Cities, countries...")}
            </div>
          </div>

          {/* Generation Options */}
          <div className="bg-slate-800 rounded-lg p-6 shadow-xl">
            <h3 className="text-xl font-semibold text-white mb-4">Generation Options</h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={includeYears}
                    onChange={(e) => setIncludeYears(e.target.checked)}
                    className="w-4 h-4 text-blue-600 bg-slate-600 border-slate-500 rounded focus:ring-blue-500"
                  />
                  <span className="text-white">Include years (2014-2026)</span>
                </label>
                
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={includeLeetSpeak}
                    onChange={(e) => setIncludeLeetSpeak(e.target.checked)}
                    className="w-4 h-4 text-blue-600 bg-slate-600 border-slate-500 rounded focus:ring-blue-500"
                  />
                  <span className="text-white">Leetspeak transformations (a→@, e→3, etc.)</span>
                </label>
                
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={includeCommonSuffixes}
                    onChange={(e) => setIncludeCommonSuffixes(e.target.checked)}
                    className="w-4 h-4 text-blue-600 bg-slate-600 border-slate-500 rounded focus:ring-blue-500"
                  />
                  <span className="text-white">Common suffixes (!, 123, password, etc.)</span>
                </label>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-white text-sm font-medium mb-2">
                    Minimum Length: {minLength}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={minLength}
                    onChange={(e) => setMinLength(Number(e.target.value))}
                    className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>
                
                <div>
                  <label className="block text-white text-sm font-medium mb-2">
                    Maximum Length: {maxLength}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={maxLength}
                    onChange={(e) => setMaxLength(Number(e.target.value))}
                    className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={generateWordlist}
              className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
            >
              <Zap className="w-5 h-5 mr-2" />
              Generate Wordlist
            </button>
          </div>
        </div>

        {/* Results Section */}
        <div className="space-y-4">
          <div className="bg-slate-800 rounded-lg p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-white">Generated Wordlist</h3>
              {generatedWords.length > 0 && (
                <button
                  onClick={exportWordlist}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center text-sm"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export .txt
                </button>
              )}
            </div>
            
            {generatedWords.length > 0 ? (
              <div>
                <div className="mb-4">
                  <span className="text-slate-400 text-sm">
                    Total words: <span className="text-white font-medium">{generatedWords.length}</span>
                  </span>
                </div>
                
                <div className="bg-slate-900 rounded-lg p-4 max-h-96 overflow-y-auto">
                  <div className="grid grid-cols-1 gap-1 text-sm">
                    {generatedWords.slice(0, 100).map((word, index) => (
                      <div key={index} className="text-slate-300 font-mono">
                        {word}
                      </div>
                    ))}
                    {generatedWords.length > 100 && (
                      <div className="text-slate-500 italic mt-2">
                        ... and {generatedWords.length - 100} more words
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-slate-500 text-center py-8">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Fill in personal information and click "Generate Wordlist" to create custom passwords.</p>
              </div>
            )}
          </div>

          {/* Usage Guidelines */}
          <div className="bg-slate-800 rounded-lg p-6 shadow-xl">
            <h4 className="text-lg font-semibold text-white mb-3">Usage Guidelines</h4>
            <div className="text-sm text-slate-300 space-y-2">
              <p>• Only use for authorized security testing</p>
              <p>• Comply with local laws and regulations</p>
              <p>• Get proper permissions before testing</p>
              <p>• Use responsibly and ethically</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WordlistGenerator;