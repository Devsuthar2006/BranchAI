# BranchAI Cloud Setup Guide

## Firebase Configuration

### 1. Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Name it "BranchAI" (or your preference)
4. Disable Google Analytics (optional)
5. Create project

### 2. Set Up Anonymous Authentication
1. Go to **Authentication** → **Sign-in method**
2. Enable **Anonymous** authentication
3. Save

### 3. Create Firestore Database
1. Go to **Firestore Database**
2. Click **Create database**
3. Start in **Production mode**
4. Choose region (e.g., `us-central1`)
5. Create

### 4. Set Security Rules
1. Go to **Firestore Database** → **Rules**
2. Replace with rules from `FIREBASE_SECURITY_RULES.txt`
3. Publish

### 5. Get Firebase Config
1. Go to **Project Settings** (gear icon)
2. Scroll to "Your apps" section
3. Click the web app icon `</>`
4. Copy the firebaseConfig object

### 6. Add Environment Variables
1. Create or edit `.env.local` in the `frontend/` directory:
```
VITE_FIREBASE_API_KEY=YOUR_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=YOUR_PROJECT.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=YOUR_PROJECT.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID
VITE_FIREBASE_APP_ID=YOUR_APP_ID
```

2. Replace values with your Firebase config

### 7. Restart Dev Server
```bash
npm run dev
```

## Usage

- **Save to Cloud**: Click the "💾 Save" button (top-right)
- **Share**: Copy the URL from the alert - it contains the canvas ID
- **Load Shared Canvas**: Open the shared URL to load someone else's canvas

## Features

✅ Anonymous authentication (no login required)
✅ Public read access (anyone can view shared canvases)
✅ Owner-only write access (only creator can edit)
✅ Automatic timestamps (createdAt, updatedAt)
✅ URL-based sharing
✅ Local fallback (localStorage when offline)

## Data Model

```
canvases/{canvasId}
├── owner: userId (string)
├── nodes: [] (array)
├── edges: [] (array)
├── childCount: {} (object)
├── createdAt: timestamp
└── updatedAt: timestamp
```
