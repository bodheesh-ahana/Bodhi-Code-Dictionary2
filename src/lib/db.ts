// This file acts as our simple database without requiring an external DB

export interface CodeSnippet {
  id: string;
  title: string;
  language: string;
  code: string;
  description?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  aiComparison?: {
    prompt: string;
    preference: 'snippet' | 'ai' | 'both';
    notes: string;
  };
  usage?: {
    timesUsed: number;
    successRate: number;
    lastUsed: string;
  };
}

// Database operations
export class SnippetDatabase {
  private snippets: CodeSnippet[] = [];

  constructor() {
    this.loadSnippets();
  }

  private async loadSnippets() {
    try {
      const response = await fetch('/api/snippets');
      const data = await response.json();
      this.snippets = data.snippets || [];
    } catch (error) {
      console.error('Error loading snippets:', error);
      this.snippets = [];
    }
  }

  private async refreshSnippets() {
    await this.loadSnippets();
  }

  async getAllSnippets(): Promise<CodeSnippet[]> {
    if (this.snippets.length === 0) {
      await this.loadSnippets();
    }
    return [...this.snippets];
  }

  getSnippetById(id: string): CodeSnippet | undefined {
    return this.snippets.find(snippet => snippet.id === id);
  }

  async addSnippet(snippet: Omit<CodeSnippet, 'id' | 'createdAt' | 'updatedAt'>): Promise<CodeSnippet> {
    try {
      const response = await fetch('/api/snippets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(snippet),
      });
      
      if (!response.ok) {
        throw new Error('Failed to add snippet');
      }
      
      const data = await response.json();
      await this.refreshSnippets();
      return data.snippet;
    } catch (error) {
      console.error('Error adding snippet:', error);
      throw error;
    }
  }

  async updateSnippet(id: string, updates: Partial<Omit<CodeSnippet, 'id' | 'createdAt'>>): Promise<CodeSnippet | null> {
    try {
      const response = await fetch('/api/snippets', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, ...updates }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update snippet');
      }
      
      await this.refreshSnippets();
      return this.snippets.find(s => s.id === id) || null;
    } catch (error) {
      console.error('Error updating snippet:', error);
      throw error;
    }
  }

  async deleteSnippet(id: string): Promise<boolean> {
    try {
      const response = await fetch(`/api/snippets?id=${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete snippet');
      }
      
      await this.refreshSnippets();
      return true;
    } catch (error) {
      console.error('Error deleting snippet:', error);
      throw error;
    }
  }

  searchSnippets(query: string): CodeSnippet[] {
    if (!query.trim()) return this.snippets;

    const lowercaseQuery = query.toLowerCase();
    return this.snippets.filter(snippet => {
      return (
        snippet.title.toLowerCase().includes(lowercaseQuery) ||
        snippet.code.toLowerCase().includes(lowercaseQuery) ||
        snippet.description?.toLowerCase().includes(lowercaseQuery) ||
        snippet.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
      );
    });
  }

  filterByTag(tag: string): CodeSnippet[] {
    if (!tag.trim()) return this.snippets;
    return this.snippets.filter(snippet => snippet.tags.includes(tag));
  }

  getAllTags(): string[] {
    const allTags = this.snippets.flatMap(snippet => snippet.tags);
    return [...new Set(allTags)].sort();
  }

  getAllLanguages(): string[] {
    const allLanguages = this.snippets.map(snippet => snippet.language);
    return [...new Set(allLanguages)].sort();
  }

  getStatistics() {
    const languageCounts = this.snippets.reduce((acc, snippet) => {
      acc[snippet.language] = (acc[snippet.language] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const mostUsedLanguage = Object.entries(languageCounts)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A';

    const totalUsageRate = this.snippets.reduce((acc, snippet) => {
      return acc + (snippet.usage?.successRate || 0);
    }, 0);

    const averageUsageRate = this.snippets.length > 0 ? totalUsageRate / this.snippets.length : 0;

    return {
      totalSnippets: this.snippets.length,
      totalLanguages: Object.keys(languageCounts).length,
      totalTags: this.getAllTags().length,
      mostUsedLanguage,
      averageUsageRate
    };
  }

  async recordUsage(id: string, copied: boolean) {
    const snippet = this.snippets.find(s => s.id === id);
    if (snippet) {
      if (!snippet.usage) {
        snippet.usage = {
          timesUsed: 0,
          successRate: 100,
          lastUsed: new Date().toISOString()
        };
      }
      
      snippet.usage.timesUsed += 1;
      snippet.usage.lastUsed = new Date().toISOString();
      
      // Update success rate based on copy vs view
      if (copied) {
        snippet.usage.successRate = Math.min(100, snippet.usage.successRate + 2);
      } else {
        snippet.usage.successRate = Math.max(0, snippet.usage.successRate - 1);
      }
      
      // Update the snippet in the database
      try {
        await this.updateSnippet(id, { usage: snippet.usage });
      } catch (error) {
        console.error('Error recording usage:', error);
      }
    }
  }

  exportSnippets(): string {
    return JSON.stringify(this.snippets, null, 2);
  }

  async importSnippets(jsonData: string): Promise<{ imported: number; duplicates: number }> {
    try {
      const importedSnippets: CodeSnippet[] = JSON.parse(jsonData);
      if (!Array.isArray(importedSnippets)) throw new Error('Invalid format');

      const existingIds = new Set(this.snippets.map(s => s.id));
      let imported = 0;
      let duplicates = 0;

      for (const snippet of importedSnippets) {
        if (existingIds.has(snippet.id)) {
          duplicates++;
        } else {
          await this.addSnippet(snippet);
          existingIds.add(snippet.id);
          imported++;
        }
      }

      return { imported, duplicates };
    } catch (error) {
      throw new Error('Invalid JSON format');
    }
  }
}

// Singleton instance
export const snippetDB = new SnippetDatabase();

// Default export for compatibility
export default snippetDB;
