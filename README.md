# QuickNotes - Modern Notes & Task Manager

> A **full-stack notes application** demonstrating modern Next.js 16 patterns, server-first architecture, MongoDB integration, and AI-powered features. Production-grade code showcasing real-world CRUD operations with authentication, workspace isolation, and type safety.

---

## 🎯 Project Overview

QuickNotes is a sophisticated note-taking application built with cutting-edge web technologies. It showcases best practices in full-stack JavaScript development: server-rendered components, client-side interactivity where needed, API route handlers, TypeScript validation, and MongoDB persistence. Perfect for demonstrating full-stack capabilities in interviews and portfolios.

---

## ✨ Key Features

- **📝 Complete CRUD Operations** - Create, read, update, delete notes with real-time feedback
- **🔐 User Authentication** - Secure signup/login with per-user workspaces
- **🏗️ Server-First Architecture** - Optimized performance with server components + selective client interactivity
- **🎨 Note Organization** - Categories, color tags, and smart archiving/trash flows
- **⭐ Importance Flagging** - Mark and filter important notes
- **🔍 Full-Text Search** - Search notes by title and content
- **🤖 AI Assistant Integration** - AI-powered title suggestions, content cleanup, and summarization (Groq API)
- **📊 Dashboard Statistics** - Quick stats on total, archived, and recent notes
- **⚡ Optimistic Updates** - Instant UI feedback without waiting for server
- **🎯 Loading States & Skeletons** - Professional UX with proper loading indicators
- **📱 Responsive Design** - Mobile-first responsive interface
- **🔔 Toast Notifications** - Real-time user feedback system
- **🔐 TypeScript & Validation** - Type-safe with Zod runtime validation

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **React 19** - UI library
- **TypeScript 5** - Type-safe development
- **TailwindCSS 4** - Utility-first styling
- **Radix UI** - Accessible component primitives
- **React Query** - Server state management (optional)

### Backend
- **Next.js API Routes** - Serverless REST API
- **Node.js Runtime** - Server execution

### Database
- **MongoDB** - NoSQL document database
- **Mongoose 9** - MongoDB ODM with schema validation

### Additional Features
- **Zod** - Runtime schema validation
- **Groq API** - AI-powered note assistance
- **NextAuth.js** - Authentication & session management

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ & npm
- MongoDB 5+ (local or MongoDB Atlas cloud)
- Groq API key (optional, for AI features)

### Installation

```bash
# 1. Clone or download project
cd next_js/crud

# 2. Install dependencies
npm install

# 3. Setup environment
cp .env.example .env.local
```

### Configure Environment Variables

Edit `.env.local`:

```env
# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/quicknotes?retryWrites=true&w=majority

# Authentication
AUTH_SECRET=your-secret-key-min-32-chars-change-in-production

# AI Features (Optional)
GROQ_API_KEY=your-groq-api-key-from-groq.com
GROQ_MODEL=mixtral-8x7b-32768
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
npm run build
npm run start
```

---

## 📁 Project Structure

```
next_js/crud/
├── app/
│   ├── api/
│   │   ├── notes/
│   │   │   ├── route.ts          # GET (list), POST (create)
│   │   │   └── [id]/
│   │   │       └── route.ts      # GET, PUT, PATCH, DELETE
│   │   ├── ai/
│   │   │   └── note-assist/      # AI note assistance endpoint
│   │   ├── auth/
│   │   │   └── [...nextauth]/    # NextAuth authentication
│   │   └── middleware.ts         # Auth middleware
│   ├── notes/
│   │   ├── page.tsx              # Notes dashboard
│   │   ├── new/page.tsx          # Create note page
│   │   ├── [id]/
│   │   │   ├── page.tsx          # View note
│   │   │   ├── edit/page.tsx     # Edit note
│   │   │   └── loading.tsx       # Loading skeleton
│   │   └── layout.tsx            # Notes layout
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Home page
│   ├── globals.css               # Global styles
│   └── loading.tsx               # Root loading state
│
├── components/
│   ├── providers/
│   │   └── toast-provider.tsx    # Toast notification provider
│   ├── ui/                       # Reusable Radix UI components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── select.tsx
│   │   └── ...
│   ├── dashboard-shell.tsx       # Layout wrapper
│   ├── empty-state.tsx           # Empty state UI
│   ├── note-form.tsx             # Create/Edit form
│   ├── note-card.tsx             # Note display component
│   ├── note-actions.tsx          # Action buttons
│   ├── recent-notes.tsx          # Recent notes section
│   ├── sidebar.tsx               # Navigation sidebar
│   ├── stats-card.tsx            # Dashboard stats
│   └── setup-notice.tsx          # Setup instructions
│
├── lib/
│   ├── models/
│   │   └── note.ts               # Mongoose Note schema
│   ├── validations/
│   │   └── note.ts               # Zod validation schemas
│   ├── db.ts                     # MongoDB connection
│   ├── constants.ts              # App constants
│   ├── utils.ts                  # Utility functions
│   └── data/
│       └── notes.ts              # Sample data
│
├── public/                       # Static assets
├── package.json                  # Dependencies
├── next.config.ts                # Next.js configuration
├── tsconfig.json                 # TypeScript config
└── .env.example                  # Environment template
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/notes` | Fetch user's notes (paginated) | ✅ Yes |
| `POST` | `/api/notes` | Create new note | ✅ Yes |
| `GET` | `/api/notes/:id` | Fetch single note | ✅ Yes |
| `PUT` | `/api/notes/:id` | Update entire note | ✅ Yes |
| `PATCH` | `/api/notes/:id` | Partial note update | ✅ Yes |
| `DELETE` | `/api/notes/:id` | Delete note | ✅ Yes |
| `POST` | `/api/ai/note-assist` | AI-powered assistance | ✅ Yes |

---

## 📊 Data Models

### Note Schema (MongoDB)

```typescript
{
  _id: ObjectId,
  userId: ObjectId,              // User ownership
  title: String,                 // Note title (50-200 chars)
  content: String,               // Note body (unlimited)
  colorTag: String,              // Color category (red, blue, green, etc.)
  isImportant: Boolean,          // Importance flag
  isArchived: Boolean,           // Archive status
  isTrashed: Boolean,            // Trash status
  createdAt: Date,               // Creation timestamp
  updatedAt: Date,               // Last update timestamp (auto)
  charCount: Number              // Content length
}
```

### Query Examples

```javascript
// Get user's active notes
db.notes.find({ userId: "123", isArchived: false, isTrashed: false })

// Get important notes
db.notes.find({ userId: "123", isImportant: true })

// Full-text search
db.notes.find({ userId: "123", $text: { $search: "search term" } })
```

---

## 🔐 Authentication Flow

1. **Signup/Login** - User creates account or logs in
2. **Session Creation** - NextAuth.js creates secure session
3. **Route Protection** - Middleware validates auth on protected routes
4. **User Isolation** - All queries filtered by userId
5. **Automatic Logout** - Session expires after inactivity

---

## 🤖 AI Features

### Note Assistance
When enabled with Groq API key, users can:
- **Generate Title** - AI suggests titles based on content
- **Clean Content** - Improve grammar and clarity
- **Create Summary** - Auto-generate executive summary

**API Endpoint:**
```bash
POST /api/ai/note-assist
Content-Type: application/json

{
  "action": "generateTitle|cleanContent|summarize",
  "content": "Note content here"
}
```

---

## 🧪 Testing the Application

### Create a Note
```bash
curl -X POST http://localhost:3000/api/notes \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Note",
    "content": "This is the content"
  }'
```

### List Notes
```bash
curl -X GET http://localhost:3000/api/notes
```

### Update Note
```bash
curl -X PUT http://localhost:3000/api/notes/[id] \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title",
    "isImportant": true
  }'
```

### Delete Note
```bash
curl -X DELETE http://localhost:3000/api/notes/[id]
```

---

## 🏗️ Architecture & UI Flow

```mermaid
flowchart LR
    User["Authenticated User"] --> Pages["App Router Pages (Dashboard / Archive / Trash / Notes)"]
    Pages --> Auth["/api/auth/* (JWT Session)"]
    Pages --> NotesAPI["/api/notes/* (Zod Validation)"]
    Pages --> AIAPI["/api/ai/* (Assist, Categorize, Summarize)"]
    NotesAPI --> DB["MongoDB (Mongoose)"]
    AIAPI --> Groq["Groq LLM API"]
```

---

## 🚀 Deployment

### Option 1: Vercel (Recommended for Next.js)
```bash
npm install -g vercel
vercel
```

### Option 2: Traditional Hosting
1. Build: `npm run build`
2. Start: `npm run start`
3. Use PM2 for process management

### Environment Setup
Ensure these variables are set on your host:
- `MONGODB_URI` - Production MongoDB URL
- `AUTH_SECRET` - Strong random secret
- `GROQ_API_KEY` - AI feature key (optional)

---

## 🎯 Code Quality & Best Practices

✅ **Server-First Architecture** - Minimal client-side code  
✅ **Type Safety** - Full TypeScript coverage  
✅ **Validation** - Zod schemas for runtime safety  
✅ **Error Handling** - Proper error boundaries and messages  
✅ **Loading States** - Skeleton loaders for better UX  
✅ **Accessibility** - ARIA labels and semantic HTML  
✅ **Performance** - Optimized components and queries  
✅ **Security** - Input sanitization and CORS  

---

## 🎯 Future Enhancements

- [ ] Collaborative note sharing
- [ ] Real-time collaborative editing (WebSockets)
- [ ] Advanced search with filters
- [ ] Custom workspace themes
- [ ] Note export (PDF, Markdown, Word)
- [ ] Mobile app with React Native
- [ ] Offline support with Service Workers
- [ ] Dark mode toggle
- [ ] Note templates
- [ ] Recurring reminders
- [ ] Integration with external APIs (Notion, OneNote)
- [ ] Automated backup system

---

## 👨‍💻 Skills Demonstrated

✅ Next.js 16 App Router  
✅ React Server Components  
✅ TypeScript & Type Safety  
✅ MongoDB & Mongoose ODM  
✅ RESTful API Design  
✅ Authentication & Authorization  
✅ User Workspace Isolation  
✅ Form Handling & Validation  
✅ Async/Await & Error Handling  
✅ TailwindCSS & Responsive Design  
✅ NextAuth.js Integration  
✅ AI API Integration  
✅ Production-Ready Code  

---

## 📄 License

MIT License

---

## 🤝 Connect

- 🐙 [GitHub — @Vikas-Singh-Dikhit](https://github.com/Vikas-Singh-Dikhit)
