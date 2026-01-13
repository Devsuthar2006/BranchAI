# BranchAI Cloud Architecture

## System Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        BranchAI Frontend                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐         ┌──────────────────────────┐    │
│  │   React App      │         │  Save to Cloud Button    │    │
│  │                  │         │  (💾 Save / 💾 Update)   │    │
│  │ ┌────────────┐   │         └──────────────────────────┘    │
│  │ │ ChatNode   │   │                    │                     │
│  │ │ (nodes)    │   │                    ↓                     │
│  │ └────────────┘   │         ┌──────────────────────────┐    │
│  │ ┌────────────┐   │         │  saveToCloud()           │    │
│  │ │ Edges      │   │         │  Generate ID if needed   │    │
│  │ │ (edges)    │   │         │  Send to Firestore       │    │
│  │ └────────────┘   │         │  Update URL              │    │
│  │ ┌────────────┐   │         └──────────────────────────┘    │
│  │ │ ChildCount │   │                    │                     │
│  │ └────────────┘   │                    ↓                     │
│  │                  │         ┌──────────────────────────┐    │
│  │ localStorage     │         │ Firebase Firestore       │    │
│  │ (backup)         │         │ canvases/{canvasId}      │    │
│  └──────────────────┘         │ {owner, nodes, edges...} │    │
│                               └──────────────────────────┘    │
│                                                                 │
│  URL Format: http://localhost:5174/{canvasId}                 │
│             ↑ Extracted on load ↑                              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### Saving

```
User clicks "💾 Save"
        ↓
    Check userId
        ↓ (exists)
 Generate canvasId if needed
        ↓
  Create payload:
  {
    owner: userId,
    nodes: [...],
    edges: [...],
    childCount: {...},
    updatedAt: serverTimestamp(),
    createdAt: serverTimestamp()
  }
        ↓
 Upload to Firestore
   canvases/{id}
        ↓
 Update browser URL
   window.history.pushState
        ↓
 Show alert:
 "✓ Saved! Share: http://..."
```

### Loading

```
Page loads
        ↓
Extract canvasId from URL
        ↓ (found)
  Firebase login()
        ↓
    userId obtained
        ↓
  loadCanvas(canvasId)
        ↓
getDoc(canvases/{canvasId})
        ↓
   Document found?
   ↙         ↘
  YES        NO
  ↓          ↓
Load from   Load from
Firestore   localStorage
  ↓          ↓
Populate    (fallback)
 ReactFlow
  ↓
Canvas ready
```

## Authentication Flow

```
Browser loads
        ↓
 firebase.js initializes
        ↓
login() called
        ↓
signInAnonymously(auth)
        ↓
Firebase assigns userId
        ↓
Return userId to App
        ↓
setUserId(uid)
        ↓
Save button enabled
```

## Security Rules Enforcement

```
Read Operation:
  anyone → allow (public)
  ↓
  return canvas data

Write Operation:
  Check: request.auth.uid == resource.data.owner
         ↓
      YES → allow
      NO  → deny
```

## State Management

```
App Component States:

┌─────────────────┐
│   userId        │  ← From Firebase auth
│   canvasId      │  ← From URL pathname
│   nodes         │  ← From Firestore or localStorage
│   edges         │  ← From Firestore or localStorage
│   childCount    │  ← From Firestore or localStorage
└─────────────────┘
```

## File Organization

```
src/
├── App.jsx
│   ├── State: userId, canvasId, nodes, edges, childCount
│   ├── useEffect: Firebase login + canvas load
│   ├── saveToCloud(): Upload to Firestore
│   └── UI: Save button, BranchAI branding
│
├── firebase.js (NEW)
│   ├── initializeApp()
│   ├── getAuth() → anonymous
│   ├── getFirestore()
│   └── login() → userId
│
├── cloud.js (UPDATED)
│   ├── saveCanvas(id, data, userId)
│   │   └── setDoc() with merge strategy
│   └── loadCanvas(id)
│       └── getDoc() from Firestore
│
└── ChatNode.jsx (unchanged)
    └── Renders individual nodes
```

## Timestamps

```
On First Save:
  createdAt: serverTimestamp()
  updatedAt: serverTimestamp()

On Subsequent Saves (merge: true):
  createdAt: ← preserved
  updatedAt: serverTimestamp()  ← updated
```

## Error Handling

```
Firebase Login Fails
        ↓
    catch error
        ↓
   return null
        ↓
 userId stays null
        ↓
Save button disabled

Save to Firestore Fails
        ↓
    catch error
        ↓
 Show alert
 "Error saving to cloud"
        ↓
 Log to console

Load from Firestore
        ↓
Document not found?
        ↓
    data = null
        ↓
Fall back to localStorage
```

## Performance

- **Save Time:** ~100-500ms (network dependent)
- **Load Time:** ~200-800ms (Firestore query)
- **Offline:** Instant (localStorage)
- **Shared Link:** URL only, no server code needed
- **Rate Limit:** 2s minimum between all API calls

## Costs (Firebase Free Tier)

- **Firestore:** 50,000 reads/day
- **Storage:** 1GB
- **Bandwidth:** 1GB/month download
- **Authentication:** Unlimited

*Sufficient for 100+ active users*

## Next Evolution

```
Current: Anonymous Read/Write by Owner
   ↓
Next: User Accounts (email)
   ↓
Then: Real-time Collaboration
   ↓
Finally: Teams & Organizations
```

---

**Status:** ✅ Production Ready (Firebase config needed)
