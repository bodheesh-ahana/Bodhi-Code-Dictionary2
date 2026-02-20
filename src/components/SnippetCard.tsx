'use client';

import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { CodeSnippet } from '@/lib/db';
import { Copy, Edit, Trash2, Tag, Clock, TrendingUp, Brain, BarChart3, Eye, X } from 'lucide-react';

interface SnippetCardProps {
  snippet: CodeSnippet;
  onEdit: (snippet: CodeSnippet) => void;
  onDelete: (id: string) => void;
  onCopy: (id: string) => void;
  isDarkMode?: boolean;
}

// Helper function to format relative time
const getRelativeTime = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours === 0) {
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      return diffMinutes === 0 ? 'Just now' : `${diffMinutes}m ago`;
    }
    return `${diffHours}h ago`;
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    return `${diffDays} days ago`;
  } else if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
  } else {
    const months = Math.floor(diffDays / 30);
    return `${months} month${months > 1 ? 's' : ''} ago`;
  }
};

export default function SnippetCard({ snippet, onEdit, onDelete, onCopy, isDarkMode = true }: SnippetCardProps) {
  const [copied, setCopied] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);
      onCopy(snippet.id);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const getLanguageIcon = (language: string) => {
    const icons: Record<string, string> = {
      javascript: '🟨',
      typescript: '🔷',
      python: '🐍',
      html: '🌐',
      css: '🎨',
      java: '☕',
      cpp: '⚙️',
      csharp: '🔷',
      php: '🐘',
      ruby: '💎',
      go: '🐹',
      rust: '🦀',
      sql: '🗃️',
      bash: '💻',
      json: '📄',
      markdown: '📝'
    };
    return icons[language.toLowerCase()] || '📄';
  };

  return (
    <>
    <div className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'} border rounded-lg overflow-hidden hover:shadow-lg transition-shadow h-full flex flex-col`}>
      {/* Header */}
      <div className={`p-4 border-b ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}>
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2 flex items-center gap-2`}>
              <span>{getLanguageIcon(snippet.language)}</span>
              {snippet.title}
            </h3>
            <div className={`flex items-center gap-4 text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              <span className="flex items-center gap-1">
                {getLanguageIcon(snippet.language)}
                {snippet.language}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {getRelativeTime(snippet.createdAt)}
              </span>
              {snippet.usage?.timesUsed && snippet.usage.timesUsed > 0 && (
                <span className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {snippet.usage.timesUsed} uses
                </span>
              )}
              {snippet.usage?.successRate && snippet.usage.successRate > 0 && (
                <span className="flex items-center gap-1">
                  <BarChart3 className="w-3 h-3" />
                  {Math.round(snippet.usage.successRate)}% success
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowModal(true)}
              className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
              title="View full code"
            >
              <Eye className="w-4 h-4" />
            </button>
            <span className="px-2 py-1 bg-blue-600 text-white text-xs rounded-full">
              {snippet.language}
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Description */}
        {snippet.description && (
          <p className={`mb-4 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
            {snippet.description}
          </p>
        )}

      {/* AI Comparison */}
      {snippet.aiComparison && (
        <div className={`mb-4 p-3 rounded-lg border ${isDarkMode ? 'bg-purple-900/20 border-purple-700/30' : 'bg-purple-50 border-purple-200'}`}>
          <div className="flex items-center gap-2 mb-2">
            <Brain className={`w-4 h-4 ${isDarkMode ? 'text-purple-400' : 'text-purple-600'}`} />
            <span className={`text-sm font-medium ${isDarkMode ? 'text-purple-400' : 'text-purple-700'}`}>AI Comparison</span>
            <span className={`text-xs px-2 py-1 rounded ${
              snippet.aiComparison.preference === 'snippet' 
                ? 'bg-green-600/20 text-green-400 border border-green-600/30'
                : snippet.aiComparison.preference === 'ai'
                ? 'bg-blue-600/20 text-blue-400 border border-blue-600/30'
                : 'bg-yellow-600/20 text-yellow-400 border border-yellow-600/30'
            }`}>
              {snippet.aiComparison.preference === 'snippet' ? 'Snippet Preferred' : 
               snippet.aiComparison.preference === 'ai' ? 'AI Preferred' : 'Both Useful'}
            </span>
          </div>
          {snippet.aiComparison.notes && (
            <p className={`text-xs ${isDarkMode ? 'text-purple-300' : 'text-purple-600'}`}>{snippet.aiComparison.notes}</p>
          )}
        </div>
      )}

      {/* Code Preview */}
      <div className="mb-4 rounded-lg overflow-hidden border border-slate-700">
        <SyntaxHighlighter
          language={snippet.language.toLowerCase()}
          style={vscDarkPlus}
          customStyle={{
            margin: 0,
            padding: '1rem',
            fontSize: '0.875rem',
            lineHeight: '1.5',
            background: '#0d1117',
            height: '200px',
            overflowY: 'auto'
          }}
        >
          {snippet.code}
        </SyntaxHighlighter>
      </div>

      {/* Tags */}
      {snippet.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {snippet.tags.map((tag, index) => (
            <span
              key={index}
              className={`flex items-center gap-1 px-2 py-1 rounded-full border text-xs ${
                isDarkMode 
                  ? 'bg-slate-700 text-slate-300 border-slate-600'
                  : 'bg-slate-100 text-slate-700 border-slate-300'
              }`}
            >
              <Tag className="w-3 h-3" />
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={handleCopy}
          className={`btn-primary flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${
            copied
              ? 'bg-green-600 hover:bg-green-700'
              : ''
          }`}
        >
          <Copy className="w-4 h-4" />
          {copied ? 'Copied!' : 'Copy'}
        </button>
        <button
          onClick={() => onEdit(snippet)}
          className="btn-secondary flex items-center gap-2 px-3 py-2 text-sm font-medium"
        >
          <Edit className="w-4 h-4" />
          Edit
        </button>
        <button
          onClick={() => onDelete(snippet.id)}
          className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Delete
        </button>
      </div>
      </div> {/* Added closing div tag for the Content section */}

      {/* Metadata */}
      <div className={`mt-4 pt-4 border-t text-xs ${isDarkMode ? 'border-slate-700 text-slate-500' : 'border-slate-200 text-slate-600'}`}>
        Created: {new Date(snippet.createdAt).toLocaleDateString()}
        {snippet.updatedAt && snippet.updatedAt !== snippet.createdAt && (
          <span className="ml-4">
            Updated: {new Date(snippet.updatedAt).toLocaleDateString()}
          </span>
        )}
      </div>
    </div>

    {/* Full Code Modal */}
    {showModal && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className={`${isDarkMode ? 'bg-slate-800' : 'bg-slate-50'} rounded-lg max-w-4xl w-full max-h-[80vh] overflow-hidden`}>
          <div className={`flex justify-between items-center p-4 border-b ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}>
            <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              {snippet.title}
            </h3>
            <button
              onClick={() => setShowModal(false)}
              className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-4 overflow-auto max-h-[60vh]">
            <SyntaxHighlighter
              language={snippet.language.toLowerCase()}
              style={vscDarkPlus}
              customStyle={{
                margin: 0,
                padding: '1rem',
                fontSize: '0.875rem',
                lineHeight: '1.5',
                background: '#0d1117',
                borderRadius: '0.5rem'
              }}
            >
              {snippet.code}
            </SyntaxHighlighter>
          </div>
          <div className={`p-4 border-t ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}>
            <button
              onClick={handleCopy}
              className={`btn-primary flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
                copied
                  ? 'bg-green-600 hover:bg-green-700'
                  : ''
              }`}
            >
              <Copy className="w-4 h-4" />
              {copied ? 'Copied!' : 'Copy Code'}
            </button>
          </div>
        </div>
      </div>
    )}
  </>
  );
}
