'use client';

import React, { useState, useEffect } from 'react';
import { CodeSnippet, snippetDB } from '@/lib/db';
import SnippetCard from '@/components/SnippetCard';
import SnippetForm from '@/components/SnippetForm';
import { Search, Filter, Plus, Download, Upload, BarChart3, Brain, Code, Database, Moon, Sun } from 'lucide-react';

export default function Home() {
  const [snippets, setSnippets] = useState<CodeSnippet[]>([]);
  const [filteredSnippets, setFilteredSnippets] = useState<CodeSnippet[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [timeFilter, setTimeFilter] = useState('all'); // all, today, week, month
  const [sortBy, setSortBy] = useState('newest'); // newest, oldest, mostUsed, title
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSnippet, setEditingSnippet] = useState<CodeSnippet | undefined>();
  const [allTags, setAllTags] = useState<string[]>([]);
  const [allLanguages, setAllLanguages] = useState<string[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [statistics, setStatistics] = useState({
    totalSnippets: 0,
    totalLanguages: 0,
    totalTags: 0,
    mostUsedLanguage: 'N/A',
    averageUsageRate: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [snippets, searchQuery, selectedLanguage, selectedTag, timeFilter, sortBy]);

  useEffect(() => {
    // Apply theme to document
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('bg-gray-900', 'text-gray-100');
      document.body.classList.remove('bg-gray-50', 'text-gray-900');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('bg-gray-900', 'text-gray-100');
      document.body.classList.add('bg-gray-50', 'text-gray-900');
    }
    
    // Save theme preference to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    }
  }, [isDarkMode]);

  const loadData = async () => {
    const allSnippets = await snippetDB.getAllSnippets();
    setSnippets(allSnippets);
    setAllTags(snippetDB.getAllTags());
    setAllLanguages(snippetDB.getAllLanguages());
    setStatistics(snippetDB.getStatistics());
  };

  const applyFilters = () => {
    let filtered = snippets;

    // Search filter
    if (searchQuery) {
      filtered = snippetDB.searchSnippets(searchQuery);
    }

    // Language filter
    if (selectedLanguage) {
      filtered = filtered.filter(s => s.language.toLowerCase() === selectedLanguage.toLowerCase());
    }

    // Tag filter
    if (selectedTag) {
      filtered = filtered.filter(s => s.tags.includes(selectedTag));
    }

    // Time filter
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    switch (timeFilter) {
      case 'today':
        filtered = filtered.filter(s => new Date(s.createdAt) >= today);
        break;
      case 'week':
        filtered = filtered.filter(s => new Date(s.createdAt) >= weekAgo);
        break;
      case 'month':
        filtered = filtered.filter(s => new Date(s.createdAt) >= monthAgo);
        break;
    }

    // Sort filter
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        break;
      case 'mostUsed':
        filtered.sort((a, b) => (b.usage?.timesUsed || 0) - (a.usage?.timesUsed || 0));
        break;
      case 'title':
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    setFilteredSnippets(filtered);
  };

  const handleAddSnippet = () => {
    setEditingSnippet(undefined);
    setIsFormOpen(true);
  };

  const handleEditSnippet = (snippet: CodeSnippet) => {
    setEditingSnippet(snippet);
    setIsFormOpen(true);
  };

  const handleSaveSnippet = async (snippetData: Omit<CodeSnippet, 'id' | 'createdAt'>) => {
    try {
      if (editingSnippet) {
        await snippetDB.updateSnippet(editingSnippet.id, snippetData);
      } else {
        await snippetDB.addSnippet(snippetData);
      }
      await loadData();
    } catch (error) {
      console.error('Error saving snippet:', error);
      alert('Failed to save snippet. Please try again.');
    }
  };

  const handleDeleteSnippet = async (id: string) => {
    if (confirm('Are you sure you want to delete this snippet?')) {
      try {
        await snippetDB.deleteSnippet(id);
        await loadData();
      } catch (error) {
        console.error('Error deleting snippet:', error);
        alert('Failed to delete snippet. Please try again.');
      }
    }
  };

  const handleCopySnippet = async (id: string) => {
    try {
      await snippetDB.recordUsage(id, true);
      await loadData();
    } catch (error) {
      console.error('Error recording usage:', error);
    }
  };

  const handleExport = () => {
    const data = snippetDB.exportSnippets();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `snippets-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const result = await snippetDB.importSnippets(e.target?.result as string);
          alert(`Imported ${result.imported} snippets. ${result.duplicates} duplicates skipped.`);
          await loadData();
        } catch (error) {
          alert('Error importing file. Please check the format.');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-slate-900 text-slate-100' : 'bg-white text-slate-900'}`}>
      {/* Header */}
      <header className={`border-b ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Code className="w-8 h-8 text-blue-500" />
              <h1 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Bodhi Code Snippet Organizer
              </h1>
            </div>
            
            {/* Theme Toggle Button */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2 rounded-lg transition-colors ${
                isDarkMode 
                  ? 'bg-slate-700 text-yellow-400 hover:bg-slate-600' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              aria-label="Toggle theme"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>

          {/* Add Snippet Button */}
          <div className="mt-4">
            <button
              onClick={handleAddSnippet}
              className="btn-primary flex items-center gap-2 px-4 py-2 rounded-lg"
            >
              <Plus className="w-4 h-4" />
              Add Snippet
            </button>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
            <div className={`${isDarkMode ? 'bg-slate-700' : 'bg-slate-100'} rounded-lg p-3`}>
              <div className={`flex items-center gap-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} text-sm`}>
                <Database className="w-4 h-4" />
                Total Snippets
              </div>
              <div className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{statistics.totalSnippets}</div>
            </div>
            <div className={`${isDarkMode ? 'bg-slate-700' : 'bg-slate-100'} rounded-lg p-3`}>
              <div className={`flex items-center gap-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} text-sm`}>
                <Code className="w-4 h-4" />
                Languages
              </div>
              <div className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{statistics.totalLanguages}</div>
            </div>
            <div className={`${isDarkMode ? 'bg-slate-700' : 'bg-slate-100'} rounded-lg p-3`}>
              <div className={`flex items-center gap-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} text-sm`}>
                <Filter className="w-4 h-4" />
                Tags
              </div>
              <div className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{statistics.totalTags}</div>
            </div>
            <div className={`${isDarkMode ? 'bg-slate-700' : 'bg-slate-100'} rounded-lg p-3`}>
              <div className={`flex items-center gap-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} text-sm`}>
                <Brain className="w-4 h-4" />
                Most Used
              </div>
              <div className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{statistics.mostUsedLanguage}</div>
            </div>
            <div className={`${isDarkMode ? 'bg-slate-700' : 'bg-slate-100'} rounded-lg p-3`}>
              <div className={`flex items-center gap-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} text-sm`}>
                <BarChart3 className="w-4 h-4" />
                Avg Success
              </div>
              <div className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{Math.round(statistics.averageUsageRate)}%</div>
            </div>
          </div>
        </div>
      </header>

      {/* Filters */}
      <div className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border-b`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'} w-4 h-4`} />
              <input
                type="text"
                placeholder="Search snippets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  isDarkMode 
                    ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400' 
                    : 'bg-white border-slate-300 text-gray-900 placeholder-slate-500'
                }`}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {/* Language Filter */}
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className={`px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  isDarkMode 
                    ? 'bg-slate-700 border-slate-600 text-white' 
                    : 'bg-white border-slate-300 text-gray-900'
                }`}
              >
                <option value="">All Languages</option>
                {allLanguages.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>

              {/* Tag Filter */}
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className={`px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  isDarkMode 
                    ? 'bg-slate-700 border-slate-600 text-white' 
                    : 'bg-white border-slate-300 text-gray-900'
                }`}
              >
                <option value="">All Tags</option>
                {allTags.map(tag => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>

              {/* Time Filter */}
              <select
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
                className={`px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  isDarkMode 
                    ? 'bg-slate-700 border-slate-600 text-white' 
                    : 'bg-white border-slate-300 text-gray-900'
                }`}
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
              </select>

              {/* Sort Filter */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className={`px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  isDarkMode 
                    ? 'bg-slate-700 border-slate-600 text-white' 
                    : 'bg-white border-slate-300 text-gray-900'
                }`}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="mostUsed">Most Used</option>
                <option value="title">By Title</option>
              </select>

              {/* Import/Export */}
              <div className="flex gap-2">
                <button
                  onClick={handleExport}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                    isDarkMode 
                      ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' 
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Download className="w-4 h-4" />
                  Export
                </button>
                <label className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                  isDarkMode 
                    ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' 
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}>
                  <Upload className="w-4 h-4" />
                  Import
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImport}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {filteredSnippets.length === 0 ? (
          <div className="text-center py-12">
            <Database className={`w-16 h-16 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'} mx-auto mb-4`} />
            <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'} mb-2`}>
              No snippets found
            </h3>
            <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-500'} mb-6`}>
              {searchQuery || selectedLanguage || selectedTag || timeFilter !== 'all'
                ? 'Try adjusting your filters or search terms'
                : 'Get started by adding your first code snippet'}
            </p>
            {!searchQuery && !selectedLanguage && !selectedTag && timeFilter === 'all' && (
              <button
                onClick={handleAddSnippet}
                className="btn-primary flex items-center gap-2 px-6 py-3 rounded-lg mx-auto"
              >
                <Plus className="w-5 h-5" />
                Add Your First Snippet
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredSnippets.map(snippet => (
              <SnippetCard
                key={snippet.id}
                snippet={snippet}
                onEdit={handleEditSnippet}
                onDelete={handleDeleteSnippet}
                onCopy={handleCopySnippet}
                isDarkMode={isDarkMode}
              />
            ))}
          </div>
        )}
      </main>

      {/* Form Modal */}
      <SnippetForm
        snippet={editingSnippet}
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveSnippet}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}
