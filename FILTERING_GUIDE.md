# 🕐 Time & Order Filtering Guide

Your Code Snippet Organizer now includes powerful **time-based filtering** and **sorting options** to help you find snippets exactly when you need them.

## 🎯 New Features Added

### ⏰ **Time Filters**
Filter snippets by when they were created:
- **All Time** - Show all snippets (default)
- **Today** - Only snippets created today
- **This Week** - Snippets from the last 7 days
- **This Month** - Snippets from the last 30 days

### 📊 **Sorting Options**
Order snippets by different criteria:
- **Newest First** - Most recently created (default)
- **Oldest First** - Earliest created
- **Most Used** - Most copied/accessed snippets
- **By Title** - Alphabetical order

### 🕒 **Relative Time Display**
Each snippet now shows when it was created:
- "Just now", "5m ago", "2h ago"
- "Yesterday", "3 days ago"
- "2 weeks ago", "1 month ago"

## 🔄 How It Works

### **Automatic ID Generation**
- Every new snippet gets a unique timestamp ID
- Example: `1771584149524` (based on current time)
- No manual ID management needed

### **Real-Time Filtering**
- Filters work instantly as you change options
- Multiple filters can be combined
- Search + Language + Time + Sort all work together

### **JSON Database Structure**
Each snippet in `db.json` includes:
```json
{
  "id": "1771584149524",
  "title": "Your Snippet",
  "createdAt": "2026-02-20T10:42:29.524Z",
  "updatedAt": "2026-02-20T10:42:29.524Z",
  "usage": {
    "timesUsed": 0,
    "successRate": 100,
    "lastUsed": "2026-02-20T10:42:29.524Z"
  }
}
```

## 🎨 UI Enhancements

### **Enhanced Filter Bar**
- Responsive layout that adapts to screen size
- All filters in one organized row
- Clear labeling and icons

### **Visual Time Indicators**
- Clock icon with relative time
- Usage statistics with trend indicators
- Success rate percentages

### **Smart Defaults**
- Starts with "Newest First" sorting
- "All Time" time filter
- Clear visual hierarchy

## 📈 Usage Examples

### **Find Recent Snippets**
1. Set Time Filter → "Today"
2. Sort → "Newest First"
3. See what you've added today

### **Find Most Useful Code**
1. Set Time Filter → "This Month"
2. Sort → "Most Used"
3. See your most valuable snippets

### **Browse by Language**
1. Set Language → "Python"
2. Sort → "By Title"
3. Alphabetical list of Python snippets

### **Quick Search + Filter**
1. Type in search: "authentication"
2. Set Time Filter → "This Week"
3. Find recent auth-related code

## 🔧 Technical Implementation

### **Time Calculations**
```javascript
// Today: snippets from 00:00 today
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

// This Week: last 7 days
const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

// This Month: last 30 days
const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
```

### **Sorting Logic**
```javascript
// Newest First
filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

// Most Used
filtered.sort((a, b) => (b.usage?.timesUsed || 0) - (a.usage?.timesUsed || 0));

// By Title
filtered.sort((a, b) => a.title.localeCompare(b.title));
```

### **Relative Time Function**
Smart time formatting that shows:
- Minutes/hours for recent items
- Days for this week
- Weeks/months for older items

## 🚀 Ready to Use

All features are now live and working:

1. **Open the app** at http://localhost:3000
2. **Try the filters** - Time and Sort dropdowns
3. **Add a new snippet** - Watch it appear with "Just now"
4. **Combine filters** - Search + Time + Sort
5. **Check db.json** - See the structured data

Your snippet organizer is now a powerful, time-aware code management system! 🎉
