# BranchAI Redesign - Visual Guide

## 🎨 Before vs After

### BEFORE (Chat App)
```
Dark Theme
├─ Black background (#0a0a0a)
├─ Chat bubbles with boxes
├─ Left/right aligned messages
├─ Cyan title (tech-y)
├─ Large "+ Branch" button
├─ Heavy shadows
├─ Scrollbars visible
└─ Feels like: Messenger, Slack, Discord
```

### AFTER (Document Editor)
```
Light Theme
├─ Colorful gradient background (animated)
├─ Paper-like nodes (glass morphism)
├─ Paragraph-based messages (flowing)
├─ Muted title (professional)
├─ Inline "↳ expand this idea"
├─ Subtle shadows
├─ Minimal scrollbars
└─ Feels like: Notion, Apple Notes, Medium
```

---

## 📐 Layout & Dimensions

### Node
```
┌─────────────────────────────┐
│ ✕  |  📎                     │  ← Delete & Attachment
├─────────────────────────────┤
│ MAIN THREAD                 │  ← Muted title
├─────────────────────────────┤
│                             │
│  User message (italic)      │  ← Muted gray, italic
│  ↳ expand this idea         │  ← Inline branch action
│                             │
│  AI Response here...        │  ← Regular paragraph
│                             │
│  More AI text continues...  │  ← Dark text, normal
│  ↳ expand this idea         │  ← Subtle action
│                             │
├─────────────────────────────│  ← Divider line
│                             │
│ Write a thought…            │  ← Input (blends in)
│                             │  ← Transparent, no border
│ Press Enter • 📎 file.pdf   │  ← Hint text
│                             │
└─────────────────────────────┘

Width:  520px
Height: 300px-85vh (flexible)
```

---

## 🎨 Color Scheme

### Background (Animated Gradient)
```
From bottom-left → top-right
├─ Soft Purple (#f5f3ff)
├─ Soft Pink (#fff5f8)
├─ Soft Blue (#f0f9ff)
├─ Soft Green (#f5fff9)
└─ Soft Orange (#fffbf0)

Animation: 15s loop, infinite, ease
```

### Node
```
Background: rgba(255, 255, 255, 0.85) + blur
Border:     rgba(255, 255, 255, 0.5)
Shadow:     rgba(0, 0, 0, 0.06) soft
```

### Text
```
Title:           #888 (muted gray)
User message:    #888 (muted gray, italic)
AI message:      #2a2a2a (dark neutral)
Hint text:       #999 (lighter gray)
Action text:     #666 (medium gray)
Error:           #d32f2f (soft red)
```

---

## ✍️ Typography

### Fonts
```
Primary: System UI (-apple-system, BlinkMacSystemFont, Inter)
```

### Sizes & Styles
```
Title:           14px, uppercase, 0.5px letter-spacing, bold
AI Message:      15px, normal, line-height 1.7
User Message:    15px, italic, line-height 1.7
Hint:            11px, muted, opacity 0.6
Actions:         13px, medium gray
```

---

## 🎯 Interactive Elements

### Buttons (Minimal)

#### Delete (✕)
```
Position:  top-right corner
Opacity:   0.6 (hidden)
On hover:  1.0 (visible)
Color:     #999 (light gray)
Size:      20px icon
```

#### Attachment (📎)
```
Position:  top-right, left of delete
Shows:     Only when file attached
Opacity:   0.7 (subtle)
On hover:  1.0
Color:     #666 (medium gray)
Tooltip:   Shows filename
```

#### Branch Action (↳ expand this idea)
```
Style:     Text (not button-like)
Color:     #999 (light gray)
Opacity:   0.6 (subtle)
On hover:  0.9 (visible)
Font:      13px, italic
```

### Input Area

#### Textarea
```
Background:  transparent (blends in)
Border:      none (top divider line only)
Placeholder: "Write a thought…"
Max-height:  200px (then scrolls)
Auto-grow:   As user types
Scrollbar:   thin, rgba(0,0,0,0.1)
```

---

## 🎬 Animations

### Gradient Background
```
Duration:    15 seconds
Timing:      ease (smooth)
Direction:   135deg radial
Repeat:      infinite
Effect:      Calming, subtle depth
```

### Cursor Blink
```
Character:   ▊ (block)
Duration:    1 second loop
Opacity:     1 → 0.3 (fade)
Color:       #666 (medium gray)
```

### Hover Effects
```
Buttons:     opacity fade (0.6 → 1.0)
Timing:      0.2s smooth
Duration:    on hover
Trigger:     mouse enter/leave
```

---

## 📱 Responsive Behavior

### Viewport
```
Desktop:  100vw × 100vh (full screen)
Tablet:   Same (content scales)
Mobile:   Nodes wrap, stay readable
```

### Nodes
```
Width:     520px (fixed, optimal reading)
Height:    Flexible (300px min, 85vh max)
Overflow:  Canvas handles (not node)
Scrolling: Only if content > viewport
```

---

## 🎨 Visual Effects

### Glass Morphism
```css
backdrop-filter: blur(10px);
background: rgba(255, 255, 255, 0.85);
border: 1px solid rgba(255, 255, 255, 0.5);
```

### Shadow (Soft)
```css
box-shadow: 0 8px 32px rgba(0, 0, 0, 0.06);
```

### Rounded Corners
```css
border-radius: 16px;
```

---

## 🎯 User Experience

### Writing Feel
```
✓ Clean, spacious
✓ Focus-friendly
✓ No distractions
✓ Natural paragraphs
✓ Minimal UI
```

### Branching Feel
```
✓ Subtle, not intrusive
✓ Inline with content
✓ Annotation-like
✓ Doesn't break flow
✓ Easy to discover
```

### Thinking Feel
```
✓ Academic, professional
✓ Document-centric
✓ Calm aesthetic
✓ No chat app vibes
✓ Intellectual workspace
```

---

## 🔧 Key CSS Classes

### Node Container
```css
.nodrag {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.5);
}
```

### Message Paragraph
```css
p {
  margin: 0 0 12px 0;
  line-height: 1.7;
  font-size: 15px;
  white-space: pre-wrap;
  word-break: break-word;
}

/* User messages */
p.user {
  font-style: italic;
  color: #888;
}

/* AI messages */
p.ai {
  font-style: normal;
  color: #2a2a2a;
}
```

### Textarea
```css
textarea {
  background: transparent;
  border: none;
  border-top: 1px solid rgba(0, 0, 0, 0.08);
  outline: none;
  resize: none;
  font-size: 15px;
  line-height: 1.6;
}
```

---

## 🌈 Design Token Summary

| Token | Value |
|-------|-------|
| bg-gradient | Animated pastels |
| node-bg | rgba(255,255,255,0.85) |
| node-blur | 10px |
| text-primary | #2a2a2a |
| text-muted | #888 |
| text-light | #999 |
| text-action | #666 |
| text-error | #d32f2f |
| border-color | rgba(0,0,0,0.08) |
| shadow | 0 8px 32px rgba(0,0,0,0.06) |
| radius | 16px |
| spacing | 32px padding |
| node-width | 520px |
| line-height | 1.7 |
| font-size | 15px (content) |

---

## ✅ Requirements Met

- ✅ No dark theme
- ✅ Light, aesthetic background
- ✅ Document-style nodes
- ✅ Paper-like appearance
- ✅ No visible borders
- ✅ No scrollbars in nodes
- ✅ Messages as paragraphs
- ✅ No left/right alignment
- ✅ User messages italic
- ✅ AI messages dark neutral
- ✅ Minimal textarea
- ✅ No send button
- ✅ Enter to submit
- ✅ Subtle branching UI
- ✅ Icon-based attachments
- ✅ Calm, professional
- ✅ Academic aesthetic
- ✅ All features preserved

---

## 🚀 Result

A **beautiful, calm, professional thinking workspace** that feels like:
- Notion
- Apple Notes
- Medium Editor
- Academic journal

Not a chat app. A **document editor for thoughts.**

---

**Design Status**: ✅ Complete  
**Feel**: Perfect for deep thinking and writing  
**Ready**: For immediate use  
