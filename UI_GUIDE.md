# BranchAI Cloud Feature - Visual Guide

## 🖥️ User Interface

### Main Canvas
```
┌─────────────────────────────────────────────────────────┐
│  BranchAI              💾 Save / 💾 Update (top-right)  │
├─────────────────────────────────────────────────────────┤
│                                                         │
│                ┌─────────────────┐                      │
│                │  Main Thread    │                      │
│  ╭────────╮    │  ┌────────────┐ │    ╭────────╮       │
│  │ Branch │◄───┤  │ Message 1  │ │───►│ Branch │       │
│  │  Node  │    │  ├────────────┤ │    │  Node  │       │
│  ╰────────╯    │  │ Message 2  │ │    ╰────────╯       │
│                │  ├────────────┤ │                      │
│                │  │ + Selection│ │                      │
│                │  └────────────┘ │                      │
│                │  + Branch ⦿   │ │                      │
│                └─────────────────┘                      │
│                                                         │
│     Background: Gradient + subtle lines               │
│     Design: Dark theme, minimal aesthetic             │
└─────────────────────────────────────────────────────────┘
```

### Save Button States

```
STATE 1: Initial (Firebase Loading)
┌────────────────┐
│ 💾 Save        │  (grayed out, disabled)
│ opacity: 0.5   │
│ cursor: wait   │
└────────────────┘

STATE 2: Ready (userId obtained)
┌────────────────┐
│ 💾 Save        │  (clickable)
│ opacity: 1.0   │
│ cursor: pointer│
│ border: #444   │
└────────────────┘
     ↓ CLICK ↓

STATE 3: After First Save
┌────────────────┐
│ 💾 Update      │  (label changes)
│ opacity: 1.0   │  (button still clickable)
│ cursor: pointer│
│ border: #444   │
└────────────────┘

HOVER STATE:
┌────────────────┐
│ 💾 Update      │  (on any state)
│ opacity: 1.0   │
│ border: #666   │ (lightens)
│ color: #999    │ (lightens)
└────────────────┘
```

### Save Success Flow

```
USER CLICKS "💾 Save"
        ↓
    Processing...
        ↓
   ✅ Success Alert:
   ┌──────────────────────────────────┐
   │ ✓ Saved! Share this link:        │
   │ http://localhost:5174/abc123def  │
   │ [Copy]                [OK]       │
   └──────────────────────────────────┘
        ↓
    URL Changes to:
    /{canvasId}
        ↓
    Button Changes to:
    "💾 Update"
```

### Empty State

```
NO CANVASES:
┌─────────────────────────────────────────────┐
│                                             │
│                                             │
│                                             │
│             No threads yet                 │
│                                             │
│           + Start New Main                 │
│           (button with border)             │
│                                             │
│                                             │
│                                             │
└─────────────────────────────────────────────┘
```

## 🔄 User Journeys

### Journey 1: Create & Share

```
┌─ User Opens App ─┐
│                  ↓
│         ┌─────────────────┐
│         │ Canvas Loads    │
│         │ (empty or saved)│
│         └─────────────────┘
│                  ↓
│    ┌────────────────────────┐
│    │ Creates Thought Nodes  │
│    │ Branches From Text     │
│    │ Builds Canvas          │
│    └────────────────────────┘
│                  ↓
│         ┌─────────────────┐
│         │ Clicks Save     │
│         └─────────────────┘
│                  ↓
│    ┌────────────────────────┐
│    │ Firebase Saves to      │
│    │ canvases/{newId}       │
│    └────────────────────────┘
│                  ↓
│    ┌────────────────────────┐
│    │ URL Changes to         │
│    │ /{canvasId}            │
│    │ Success Alert Shows    │
│    │ Shareable URL          │
│    └────────────────────────┘
│                  ↓
│         ┌─────────────────┐
│         │ User Copies URL │
│         │ & Shares        │
│         └─────────────────┘
│
└─ END ─
```

### Journey 2: Receive & View Shared Canvas

```
┌─ Friend Receives URL ─┐
│                       ↓
│        ┌──────────────────────┐
│        │ Opens Link in Browser│
│        │ (private/incognito)  │
│        └──────────────────────┘
│                       ↓
│        ┌──────────────────────┐
│        │ App Extracts canvasId│
│        │ from URL pathname    │
│        └──────────────────────┘
│                       ↓
│        ┌──────────────────────┐
│        │ Firebase Login       │
│        │ Anonymous Auth       │
│        │ Gets Friend's userId │
│        └──────────────────────┘
│                       ↓
│        ┌──────────────────────┐
│        │ Firestore Fetches    │
│        │ canvases/{canvasId}  │
│        │ (public read access) │
│        └──────────────────────┘
│                       ↓
│        ┌──────────────────────┐
│        │ Canvas Loads with    │
│        │ nodes + edges        │
│        │ + childCount         │
│        └──────────────────────┘
│                       ↓
│        ┌──────────────────────┐
│        │ Friend Views Canvas  │
│        │ Read-only (blocked   │
│        │ by Firestore rules)  │
│        └──────────────────────┘
│
└─ END ─
```

## 📱 Responsive States

### Desktop (Full Width)
```
┌─────────────────────────────────────────┐
│ BranchAI      💾 Save (top-right)       │
├─────────────────────────────────────────┤
│                                         │
│      ┌──────────┐    ┌──────────┐     │
│      │ Node 1   │────│ Node 2   │     │
│      └──────────┘    └──────────┘     │
│            ╲            ╱              │
│             ╲          ╱               │
│              ┌────────┐                │
│              │ Node 3 │                │
│              └────────┘                │
│                                         │
└─────────────────────────────────────────┘
```

## 🎨 Visual Hierarchy

```
PRIMARY (Most Attention):
  - Canvas nodes with content
  - Save button (when needed)

SECONDARY (Support):
  - BranchAI branding (top-left)
  - Background gradient
  - Connection lines

TERTIARY (Minimal):
  - Grid lines
  - Mini map
  - Controls
```

## ⚡ Interaction States

### Button Interaction

```
Normal
  color: #666
  border: #444
  ↓
Hover
  color: #999
  border: #666
  ↓
Active (Clicked)
  API call in progress
  ↓
Success
  Text changes: "💾 Save" → "💾 Update"
  URL updates
  Alert shown
```

### Loading States

```
Firebase Auth Loading:
  Button: Disabled (opacity 0.5)
  Text: "💾 Save"
  Message: Wait for userId

Firestore Query Loading:
  Canvas: Spinner (if implemented)
  Nodes: Empty until loaded

API Saving:
  Button: Disabled during request
  Text: "💾 Save"
  Feedback: None yet (could add)

Error State:
  Alert: "Error saving to cloud"
  Button: Re-enabled for retry
```

## 📊 Canvas Persistence Indicator

```
Could Add (Optional):
┌──────────────────┐
│ ✓ Last saved:    │
│   2 minutes ago  │
└──────────────────┘

Or:
┌──────────────────┐
│ 🟢 Saved         │ (green dot)
│ 🟡 Saving...     │ (yellow dot)
│ 🔴 Error         │ (red dot)
└──────────────────┘
```

## 🔐 Permission Visual

```
OWNER (Can Edit):
  ┌─────────────────┐
  │ Your Canvas     │
  │ [Node]  [Edit]  │
  │ [Node]  [Edit]  │
  │ ✎ Input field   │
  │ 💾 Save button  │
  └─────────────────┘

NON-OWNER (Read-Only):
  ┌─────────────────┐
  │ Shared Canvas   │
  │ [Node]          │
  │ [Node]          │
  │ (no edit)       │
  │ (no input)      │
  │ (no save)       │
  └─────────────────┘
```

## 🌍 URL Display

```
Initial State:
  URL: http://localhost:5174/

After Save:
  URL: http://localhost:5174/abc123def456

Shared (Copy to clipboard):
  http://localhost:5174/abc123def456
  ^-- Embeds canvasId
  ^-- Public readable
  ^-- No auth tokens
  ^-- Shareable instantly
```

## 📲 Toast/Alert Messages

```
Success:
  "✓ Saved! Share this link: http://..."
  [OK] button
  Duration: 5 seconds (or until clicked)

Error:
  "Error saving to cloud"
  [OK] button
  Suggests check console

Loading:
  "Logging in..."
  No button
  Auto-dismisses when done
```

---

**Color Scheme:**
- Primary: #0ff (cyan text on dark nodes)
- Border: #333-#555 (dark gray range)
- Text: #666-#ccc (gray range)
- Background: #0a0a0a-#1a1a1a (very dark)
- Accent: #999 (hover state)

**Typography:**
- Title: 24px, bold, #666
- Button: 12px, 500 weight
- Content: 14px, normal
- Small text: 11px

**Spacing:**
- Top/bottom margins: 8-12px
- Left/right padding: 16-20px
- Button padding: 8px 16px

**Interactions:**
- Transitions: 0.2s
- Cursor changes on hover
- Opacity feedback
- Color changes on state

---

**Status:** Ready for user interaction after Firebase setup! 🎉
