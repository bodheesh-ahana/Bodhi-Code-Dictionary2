# 🚀 Bodhi Code Snippet Organizer

A modern **Next.js** application for organizing, managing, and comparing your code snippets with AI-generated alternatives. Built with a futuristic UI design for the modern developer experience.

## ✨ Features

### 🧠 **AI-Era Capabilities**
- **AI Comparison Tracking**: Compare your snippets with AI-generated alternatives
- **Preference Analytics**: Track when your solutions outperform AI
- **Prompt Library**: Store effective prompts alongside your code
- **Usage Analytics**: Monitor success rates and usage patterns

### 📝 **Core Functionality**
- **Smart Search**: Instant search across titles, code, descriptions, and tags
- **Tag Management**: Organize snippets with custom tags
- **Syntax Highlighting**: Beautiful code highlighting with Prism.js
- **Import/Export**: Backup and share your snippet collections
- **Usage Tracking**: Monitor how often snippets are used and their success rates

### 🎨 **Modern UI/UX**
- **Dark Theme**: Easy on the eyes professional interface
- **Responsive Design**: Works perfectly on mobile and desktop
- **Real-time Statistics**: Dashboard with usage analytics
- **Smooth Animations**: Modern transitions and micro-interactions

### 💾 **Data Management**
- **JSON Database**: Simple file-based storage (no external DB needed)
- **Local Storage**: Browser-based persistence
- **Privacy First**: All data stays local, no cloud dependencies

## 🛠️ Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Syntax Highlighting**: React Syntax Highlighter (Prism.js)
- **Database**: JSON file with LocalStorage fallback

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm, yarn, or pnpm

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd code-snippet-organizer
```

2. **Install dependencies**
```bash
npm install
# or
yarn install
# or
pnpm install
```

3. **Run the development server**
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

4. **Open your browser**
Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
code-snippet-organizer/
├── src/
│   ├── app/
│   │   └── page.tsx              # Main application page
│   ├── components/
│   │   ├── SnippetCard.tsx       # Individual snippet display
│   │   └── SnippetForm.tsx       # Add/Edit snippet form
│   ├── lib/
│   │   └── db.js                 # JSON database management
│   └── ...
├── public/
├── README.md
└── package.json
```

## 🎯 How to Use

### Adding Snippets
1. Click **"+ Add Snippet"** button
2. Fill in the details:
   - **Title**: Descriptive name
   - **Language**: Programming language
   - **Code**: Your code snippet
   - **Description**: What it does (optional)
   - **Tags**: Comma-separated tags for organization
3. **AI Comparison** (optional):
   - Add the prompt you used
   - Compare with AI-generated code
   - Note your preference and why
4. Click **"Save Snippet"**

### Managing Snippets
- **📋 Copy**: One-click copy to clipboard with usage tracking
- **✏️ Edit**: Modify existing snippets
- **🗑️ Delete**: Remove unwanted snippets
- **📊 Analytics**: View usage statistics and success rates

### Search & Filter
- **Search Bar**: Find snippets instantly
- **Language Filter**: Filter by programming language
- **Tag Filter**: Filter by specific tags

### Import/Export
- **📥 Export**: Download your snippets as JSON
- **📤 Import**: Upload and merge snippet collections

## 🧠 AI-Era Features Explained

### AI Comparison System
Each snippet can include:
- **Prompt Used**: What prompt generated similar AI code
- **Preference**: Whether your snippet or AI version worked better
- **Notes**: Why you preferred one approach over the other

### Usage Analytics
Track:
- **Times Used**: How often you copy each snippet
- **Success Rate**: Percentage of successful usage
- **Last Used**: When you last accessed the snippet

### Statistics Dashboard
Real-time insights:
- **Total Snippets**: Your personal library size
- **Languages Covered**: Diversity of your code
- **Tag Distribution**: Organization patterns
- **Most Used Language**: Your primary focus
- **Average Success Rate**: Overall effectiveness

## 🔧 Customization

### Adding New Languages
Edit `src/components/SnippetForm.tsx` and add to the languages array:
```typescript
const languages = [
  'javascript', 'typescript', 'python', 'html', 'css',
  'your-new-language', // Add here
  // ... other languages
];
```

### Theme Customization
Modify Tailwind CSS configuration in `tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      // Add your custom colors
    }
  }
}
```

### Database Schema
The JSON database structure in `src/lib/db.js`:
```typescript
interface CodeSnippet {
  id: string;
  title: string;
  language: string;
  code: string;
  description?: string;
  tags: string[];
  createdAt: string;
  updatedAt?: string;
  aiComparison?: {
    prompt: string;
    aiGenerated?: string;
    preference: 'snippet' | 'ai' | 'both';
    notes?: string;
  };
  usage?: {
    timesUsed: number;
    lastUsed?: string;
    successRate: number;
  };
}
```

## 📈 Why This Matters in the AI Era

### The Hybrid Approach
- **AI** = Fresh generation, learning, exploration
- **Snippet Manager** = Proven solutions, personal patterns, instant recall

### Real-World Benefits
- **Privacy**: Keep sensitive code local
- **Performance**: Instant access, no API calls
- **Reliability**: No downtime, no rate limits
- **Personalization**: Your specific context and conventions
- **Learning**: Track your growth and decision-making

## 🚀 Deployment

### Vercel (Recommended)
```bash
npm run build
# Deploy to Vercel
```

### Other Platforms
```bash
npm run build
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) for the amazing framework
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling
- [Prism.js](https://prismjs.com/) for syntax highlighting
- [Lucide](https://lucide.dev/) for beautiful icons

---

**Built with ❤️ for developers who leverage both AI and personal expertise in the modern coding era!**
