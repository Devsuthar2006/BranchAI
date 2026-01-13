# BranchAI - Cloud Save & Share Feature

## Overview

BranchAI now supports **cloud persistence** with **shareable links**, powered by Firebase. Create your thought canvas, save it to the cloud, and share the URL with anyone to collaborate or showcase your work.

## Quick Start

### Prerequisites
- Node.js 16+
- npm or yarn
- Firebase account (free tier)

### Setup

1. **Clone/Install**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure Firebase** (see [FIREBASE_SETUP.md](./FIREBASE_SETUP.md))
   - Create Firebase project
   - Enable Anonymous auth + Firestore
   - Add environment variables to `.env.local`

3. **Run**
   ```bash
   npm run dev
   ```

4. **Visit** `http://localhost:5174`

## Usage

### Saving Your Canvas

1. Create your thought nodes and branches
2. Click **"💾 Save"** button (top-right)
3. Canvas ID is generated automatically
4. Share the URL that appears in the alert

### Loading a Shared Canvas

- Open a URL like `http://localhost:5174/abc123def456`
- Canvas loads automatically from cloud
- Read-only (you can view but only owner can edit)

### Features

✅ **Anonymous Authentication** - No signup needed
✅ **Real-time Sync** - Changes persist to cloud
✅ **URL Sharing** - Simple shareable links
✅ **Automatic Backups** - localStorage fallback
✅ **Owner Protection** - Only creator can edit
✅ **Public Reading** - Anyone can view shared canvases

## Data Stored in Firestore

```
canvases/
  ├── {canvasId}/
  │   ├── owner: "userId"
  │   ├── nodes: [{...}]
  │   ├── edges: [{...}]
  │   ├── childCount: {count}
  │   ├── createdAt: timestamp
  │   └── updatedAt: timestamp
```

## Security

All canvases are **public readable** but **owner-only writable**. See [FIREBASE_SECURITY_RULES.txt](./FIREBASE_SECURITY_RULES.txt) for the exact security configuration.

## File Structure

```
src/
├── App.jsx              # Main app with save/load logic
├── ChatNode.jsx         # Individual nodes
├── firebase.js          # Firebase config & auth
├── cloud.js             # Firestore save/load functions
├── gemini.js            # AI integration
└── ...

frontend/
├── FIREBASE_SETUP.md    # Setup instructions
├── FIREBASE_SECURITY_RULES.txt
└── .env.local.example   # Environment template
```

## Troubleshooting

### "Logging in..." message appears
- Firebase initialization is still happening
- Wait a moment, then try saving again

### Save fails silently
- Check `.env.local` for correct Firebase credentials
- Verify Firestore security rules are deployed
- Check browser console for errors

### Shared link doesn't load
- Verify the canvas ID is correct
- Check Firestore has the document with that ID
- Try refreshing the page

## Tech Stack

- **React 19** - UI framework
- **ReactFlow 11** - Canvas/node graph
- **Firebase v9** - Backend (Auth + Firestore)
- **Gemini 2.5 Flash API** - AI responses
- **Vite 7** - Build tool

## Future Enhancements

- [ ] Real-time collaboration (multiple users editing same canvas)
- [ ] Canvas templates/gallery
- [ ] Export to PDF/JSON
- [ ] Version history/snapshots
- [ ] Comments/annotations on nodes
- [ ] Private canvases (with permission system)

## License

MIT
