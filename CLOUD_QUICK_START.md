# BranchAI Cloud Quick Reference

## 🚀 Setup (5 minutes)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create project → Enable Anonymous Auth → Create Firestore
3. Copy config to `.env.local`:
   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   ...
   ```
4. Deploy security rules from `FIREBASE_SECURITY_RULES.txt`
5. Restart dev server

## 💾 Saving Canvases

**Button Location:** Top-right corner

**First Save:**
- Creates unique canvas ID
- Saves nodes + edges + childCount to Firestore
- Button changes from "💾 Save" → "💾 Update"
- Shows alert with shareable URL

**Subsequent Saves:**
- Updates existing canvas
- Preserves `createdAt` timestamp
- Updates `updatedAt` timestamp

## 🔗 Sharing

**How:** Share the URL (e.g., `http://localhost:5174/abc123def456`)

**What Happens:**
- Anyone opening link sees the canvas
- Read-only if not owner (Firestore rules enforce)
- Canvas loads from cloud instantly

**Owner:**
- Only creator can edit the shared canvas
- Determined by Firebase `userId`

## 💻 Offline/Fallback

**No Internet?**
- LocalStorage preserves changes
- Next connection syncs to cloud

**No Firebase Config?**
- App still works with localStorage
- Button disabled until userId loads

## 🔐 Security

```
Read:  ✅ Anyone (public canvases)
Write: 🔒 Only owner
```

See `FIREBASE_SECURITY_RULES.txt` for details.

## 📊 Data Structure

```
Firestore Document: canvases/{canvasId}
├── owner: "abc123"
├── nodes: [...]
├── edges: [...]
├── childCount: {...}
├── createdAt: 1705102400
└── updatedAt: 1705102400
```

## 🛠️ Troubleshooting

| Issue | Solution |
|-------|----------|
| Button grayed out | Firebase still initializing |
| Save fails silently | Check `.env.local` Firebase config |
| Shared link doesn't load | Verify canvasId in URL, check Firestore |
| Can't edit shared canvas | You're not the owner (by design) |
| Data lost on refresh | Check `.env.local` setup |

## 📁 Key Files

- `src/App.jsx` - Main app, save logic
- `src/firebase.js` - Firebase config & auth
- `src/cloud.js` - Firestore save/load
- `.env.local` - Firebase credentials (SECRET)
- `FIREBASE_SETUP.md` - Full setup guide
- `FIREBASE_SECURITY_RULES.txt` - Security config

## 🎯 Features

- ✅ No signup required (anonymous auth)
- ✅ Persistent cloud storage
- ✅ Instant sharing
- ✅ Auto-timestamps
- ✅ Owner protection
- ✅ Public reading
- ✅ Offline support
- ✅ Rate limited (2s minimum)

## 🔄 Workflow Example

```
1. Create thought nodes
   ↓
2. Click "💾 Save"
   ↓
3. Get URL: http://localhost:5174/abc123
   ↓
4. Share with friend
   ↓
5. Friend opens link
   ↓
6. Canvas loads from Firestore
   ↓
7. Friend sees your thoughts (read-only)
```

## 🚀 Production Deployment

When deploying to production:

1. Update Firebase config for production domain
2. Update CORS settings in Firebase console
3. Set appropriate rate limits
4. Monitor Firestore usage
5. Set up backups/snapshots
6. Consider adding user authentication (optional)

---

**Questions?** See `FIREBASE_SETUP.md` or `CLOUD_FEATURES.md`
