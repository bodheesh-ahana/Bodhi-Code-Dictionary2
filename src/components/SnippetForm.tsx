'use client';

import React, { useState, useEffect } from 'react';
import { CodeSnippet } from '@/lib/db';
import { X, Save, Brain, Sparkles } from 'lucide-react';

interface SnippetFormProps {
  snippet?: CodeSnippet;
  isOpen: boolean;
  onClose: () => void;
  onSave: (snippet: Omit<CodeSnippet, 'id' | 'createdAt'>) => void;
  isDarkMode?: boolean;
}

export default function SnippetForm({ snippet, isOpen, onClose, onSave, isDarkMode = true }: SnippetFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    language: '',
    code: '',
    description: '',
    tags: '',
    aiComparison: {
      prompt: '',
      preference: 'snippet' as 'snippet' | 'ai' | 'both',
      notes: ''
    }
  });

  const [showAiSection, setShowAiSection] = useState(false);

  const languages = [
    'javascript', 'typescript', 'python', 'html', 'css', 'java', 
    'cpp', 'csharp', 'php', 'ruby', 'go', 'rust', 'sql', 'bash', 
    'json', 'markdown', 'other'
  ];

  useEffect(() => {
    if (snippet) {
      setFormData({
        title: snippet.title,
        language: snippet.language,
        code: snippet.code,
        description: snippet.description || '',
        tags: snippet.tags.join(', '),
        aiComparison: {
          prompt: snippet.aiComparison?.prompt || '',
          preference: snippet.aiComparison?.preference || 'snippet',
          notes: snippet.aiComparison?.notes || ''
        }
      });
      setShowAiSection(!!snippet.aiComparison);
    } else {
      setFormData({
        title: '',
        language: '',
        code: '',
        description: '',
        tags: '',
        aiComparison: {
          prompt: '',
          preference: 'snippet',
          notes: ''
        }
      });
      setShowAiSection(false);
    }
  }, [snippet, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const snippetData = {
      title: formData.title.trim(),
      language: formData.language,
      code: formData.code.trim(),
      description: formData.description.trim(),
      tags: formData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0),
      updatedAt: new Date().toISOString(),
      aiComparison: showAiSection ? {
        prompt: formData.aiComparison.prompt.trim(),
        preference: formData.aiComparison.preference,
        notes: formData.aiComparison.notes.trim()
      } : undefined
    };

    onSave(snippetData);
    onClose();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name.startsWith('aiComparison.')) {
      const aiField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        aiComparison: {
          ...prev.aiComparison,
          [aiField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto`}>
        {/* Header */}
        <div className={`flex items-center justify-between p-6 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <h2 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            {snippet ? 'Edit Snippet' : 'Add New Snippet'}
          </h2>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg transition-colors ${
              isDarkMode 
                ? 'hover:bg-gray-700 text-gray-400' 
                : 'hover:bg-gray-100 text-gray-600'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                }`}
                placeholder="Enter snippet title..."
                required
              />
            </div>

            <div>
              <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                Language *
              </label>
              <select
                name="language"
                value={formData.language}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                required
              >
                <option value="">Select Language</option>
                {languages.map(lang => (
                  <option key={lang} value={lang}>
                    {lang.charAt(0).toUpperCase() + lang.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Code */}
          <div>
            <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
              Code *
            </label>
            <textarea
              name="code"
              value={formData.code}
              onChange={handleChange}
              rows={12}
              className={`w-full px-3 py-2 border rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              }`}
              placeholder="Paste your code here..."
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              }`}
              placeholder="What does this snippet do?"
            />
          </div>

          {/* Tags */}
          <div>
            <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
              Tags
            </label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              }`}
              placeholder="react, hooks, typescript (comma-separated)"
            />
          </div>

          {/* AI Comparison Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-400" />
                <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>AI Comparison</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAiSection(!showAiSection)}
                className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
              >
                {showAiSection ? 'Hide' : 'Show'} AI Section
              </button>
            </div>

            {showAiSection && (
              <div className="space-y-4 p-4 bg-purple-900/20 border border-purple-700/30 rounded-lg">
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-2">
                    AI Prompt Used
                  </label>
                  <textarea
                    name="aiComparison.prompt"
                    value={formData.aiComparison.prompt}
                    onChange={handleChange}
                    rows={2}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                      isDarkMode 
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                    }`}
                    placeholder="What prompt did you use to generate similar code?"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-2">
                    Preference
                  </label>
                  <select
                    name="aiComparison.preference"
                    value={formData.aiComparison.preference}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                      isDarkMode 
                        ? 'bg-gray-700 border-gray-600 text-white' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  >
                    <option value="snippet">My Snippet</option>
                    <option value="ai">AI Generated</option>
                    <option value="both">Both Useful</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-2">
                    Notes
                  </label>
                  <textarea
                    name="aiComparison.notes"
                    value={formData.aiComparison.notes}
                    onChange={handleChange}
                    rows={2}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                      isDarkMode 
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                    }`}
                    placeholder="Why did you prefer one over the other?"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className={`flex justify-end gap-3 pt-4 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 rounded-lg transition-colors font-medium ${
                isDarkMode 
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              <Save className="w-4 h-4" />
              {snippet ? 'Update' : 'Save'} Snippet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
