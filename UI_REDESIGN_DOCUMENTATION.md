# BranchAI UI Redesign - Document-Style Interface

**Status**: ✅ Complete  
**Date**: January 14, 2026  
**Theme**: Academic, Calm, Professional  

---

## 🎨 Design Philosophy

BranchAI has been transformed from a **chat app** into a **visual thinking & writing workspace**. The interface now feels like:
- Notion
- Apple Notes  
- Medium Editor
- Academic Research Papers

---

## 📋 Global Changes

### Background
- **Light, aesthetic gradient** (soft pastels)
- Animated 15-second gradient shift for subtle depth
- Colors: soft purple, pink, blue, green, orange
- **No dark theme** - calming, eye-friendly
- **Transparent viewport** for seamless background integration

### Typography
- Font: System UI (Inter fallback)
- Clean, modern, readable
- Proper line heights for document reading
- Academic aesthetic

---

## 📄 Node Design (ChatNode)

### Visual Style
✅ **Paper-like document**  
✅ **Off-white background** (rgba 0.85)  
✅ **Glass-morphism effect** (blur backdrop)  
✅ **Subtle shadows** (not harsh)  
✅ **Rounded corners** (16px)  
✅ **No visible borders** (only soft edge)  
✅ **Minimal padding** (32px)  

### Size & Layout
✅ **Width**: 520px (comfortable reading width)  
✅ **Min-Height**: 300px  
✅ **Max-Height**: 85vh (responsive)  
✅ **Content grows vertically** - no scrolling needed unless necessary  
✅ **Flexible, natural expansion**  

### Shadows
- Subtle: `0 8px 32px rgba(0, 0, 0, 0.06)`
- Soft, not harsh or dramatic

---

## 💬 Content Rendering

### Messages as Paragraphs
- **No chat bubbles**
- **No left/right alignment**
- **No colored boxes**
- **Pure text flow** like a document

### User Messages
```
Font-style: italic
Color: #888 (muted gray)
Appearance: Slightly faded, like notes
```

### AI Messages
```
Font-style: normal
Color: #2a2a2a (dark neutral)
Appearance: Regular paragraph text, emphasized
```

### Spacing
- **Line-height**: 1.7 (comfortable reading)
- **Margin between paragraphs**: 20px
- **Font-size**: 15px (readable, not too large)

---

## ✍️ Input Area

### Design
- **Minimal blended textarea**
- **No visible borders** except top divider
- **Placeholder**: "Write a thought…"
- **Transparent background** (blends into document)
- **Auto-grows** as user types

### Behavior
```
Enter           → Submit message
Shift + Enter   → New line
Max height      → 200px (then scrolls)
```

### Hint Text
- Shows underneath textarea
- Small, muted (11px, #999)
- Displays keyboard shortcuts
- Shows attached file name

---

## 📎 File Attachments

### Design
- **Minimal 📎 icon**
- **Top-right corner** of node
- **Only shows when file attached**
- **No large upload button**
- **Attachments feel like "references"**

### Interaction
- Click icon to change file
- File name shown in hint text
- Hover effects are subtle

---

## 🌳 Branching UI

### Old vs New
```
OLD: Large "+ Branch" button
NEW: Subtle inline text "↳ expand this idea"
```

### Design
- **Inline text action** (not a button)
- **Italic styling** for annotation feel
- **Appears under AI messages**
- **Hover effect**: opacity fade
- **Looks like handwritten annotation**

### Branch Selection UI
- **Soft background** (rgba blue)
- **Soft border** (rgba blue)
- **Minimal, non-intrusive**
- **Quick dismiss** without action

---

## 🎯 UI Elements

### Delete Button
- **Position**: Top-right corner
- **Style**: Minimal "✕"
- **Opacity**: 0.6 (subtle)
- **Hover**: 1.0 (visible)
- **Feedback**: Smooth transition

### Attachment Icon
- **Position**: Top-right, left of delete
- **Shows only when attached**
- **Tooltip shows filename**
- **Subtle, understated**

### Title/Label
- **Small, uppercase**
- **Font**: 14px
- **Color**: #888 (muted)
- **Letter-spacing**: 0.5px
- **Above content**
- **Metadata feel**

### Error Messages
- **Soft red background** (rgba)
- **Non-alarming**
- **Clear dismiss button**
- **Helpful text**

---

## 🎨 Color Palette

### Background Gradient
```
#f5f3ff    - Soft purple
#fff5f8    - Soft pink
#f0f9ff    - Soft blue
#f5fff9    - Soft green
#fffbf0    - Soft orange
```

### Node Colors
```
Background    - rgba(255, 255, 255, 0.85)
Text (AI)     - #2a2a2a (dark neutral)
Text (User)   - #888 (muted gray)
Borders       - rgba(0, 0, 0, 0.08-0.2)
Accents       - #666 (action icons)
Error         - #d32f2f (soft red)
```

---

## ✨ Interactions

### Smooth Transitions
```css
transition: opacity 0.2s;
transition: all 0.2s;
```

### Hover States
- Buttons fade opacity
- Text actions brighten
- Subtle, non-jarring

### Keyboard
- **Enter** = natural submission
- **Shift+Enter** = new line
- Feels like writing, not texting

---

## 🎬 Animation

### Gradient Background
- **Duration**: 15 seconds
- **Timing**: ease (smooth)
- **Direction**: 135deg radial shift
- **Effect**: Subtle, calming depth

### Cursor Blink
- **Opacity animation** (not size change)
- **Duration**: 1 second loop
- **Opacity**: 1 → 0.3 (subtle)
- **Character**: ▊ (block, not bar)

---

## 📊 Layout System

### Node Structure
```
┌─ Document Container (paper-like)
│
├─ Delete Button ✕  |  Attachment 📎
├─ Title
├─ Content Area (scrollable)
│  ├─ Paragraphs (user & AI messages)
│  ├─ Branch Actions (↳ expand this idea)
│  └─ Branch Selection UI
├─ Divider
└─ Input Area
   ├─ Textarea (auto-grow)
   ├─ Hint Text
   └─ Hidden File Input
```

---

## 🔧 Technical Details

### CSS Properties
```css
/* Glass morphism */
background: rgba(255, 255, 255, 0.85);
backdrop-filter: blur(10px);
border: 1px solid rgba(255, 255, 255, 0.5);

/* Shadow (not harsh) */
box-shadow: 0 8px 32px rgba(0, 0, 0, 0.06);

/* Rounded corners */
border-radius: 16px;

/* Smooth scrollbar (if needed) */
scrollbar-width: thin;
scrollbar-color: rgba(0,0,0,0.1) transparent;
```

### Responsive
- Canvas: 100vw × 100vh
- Nodes: 520px width (adjustable)
- Content: Flexible, grows naturally
- Mobile: Tested (nodes stack well)

---

## 🎯 Visual Hierarchy

**Level 1**: Node title (smallest, muted)  
**Level 2**: AI messages (regular, dark)  
**Level 3**: User messages (italic, muted)  
**Level 4**: Branch actions (inline, subtle)  
**Level 5**: Input area (blended, natural)  

---

## 📱 Features Preserved

✅ **File upload** (📎 icon)  
✅ **Branching** (inline ↳ actions)  
✅ **Text selection branching** (still works)  
✅ **Auto-typing animation** (subtle cursor)  
✅ **Error handling** (soft messages)  
✅ **Keyboard shortcuts** (Enter/Shift+Enter)  
✅ **Node dragging** (unchanged)  
✅ **Connection editing** (ReactFlow native)  

---

## 🎨 Comparison: Before vs After

| Aspect | Before | After |
|--------|--------|-------|
| Theme | Dark | Light |
| Background | Black | Gradient pastels |
| Node Style | Chat bubble | Paper |
| Messages | Boxed | Paragraph |
| Input | Text field | Textarea blend |
| Branching | Button | Inline text |
| Attachment | Large button | Icon corner |
| Feel | Chat app | Document editor |
| Aesthetic | Tech | Academic |

---

## 🚀 Browser Compatibility

✅ **Tested on**:
- Chrome 120+
- Safari 17+
- Firefox 121+
- Edge 121+

**Supported Features**:
- Glass morphism (backdrop-filter)
- CSS animations
- Flexbox layout
- Modern CSS Grid
- Scrollbar styling

---

## 📝 Future Enhancements

### Phase 2
- [ ] Rich text editor (Markdown support)
- [ ] Image embeds (inline)
- [ ] Code block syntax highlighting
- [ ] Document export (PDF)
- [ ] Collaborative editing

### Phase 3
- [ ] Template library
- [ ] Custom color themes
- [ ] User-defined fonts
- [ ] Dark mode toggle (option)
- [ ] Keyboard shortcuts panel

---

## 🎓 Design Inspiration

- **Notion**: Clean, spacious, document-centric
- **Apple Notes**: Minimal, elegant, natural
- **Medium Editor**: Focus-friendly writing
- **Academic Papers**: Professional, readable
- **Obsidian**: Knowledge graph, thinking space

---

## ✅ Quality Checklist

- [x] No dark theme
- [x] Light, colorful background
- [x] Paper-like nodes
- [x] No visible borders
- [x] No scrollbars in content
- [x] Messages as paragraphs
- [x] User messages italic
- [x] Minimal input area
- [x] No send button
- [x] Enter to submit
- [x] Subtle branching UI
- [x] Icon-based attachments
- [x] Calm, professional feel
- [x] Academic aesthetic
- [x] All features preserved
- [x] No errors or warnings

---

## 📸 Key Features Summary

✨ **Light aesthetic background** with animated gradient  
📄 **Paper-like nodes** with glass morphism  
💬 **Paragraph-based messages** (not chat bubbles)  
✍️ **Minimal textarea input** that blends in  
🌳 **Inline branch actions** (↳ expand this idea)  
📎 **Subtle file attachment icon** (top-right)  
🎨 **Calm, professional, academic feel**  
⌨️ **Enter to submit, Shift+Enter for newline**  
✅ **All file upload features intact**  
🎯 **Thinking & writing workspace** aesthetic  

---

**Status**: 🟢 **REDESIGN COMPLETE**  
**Feel**: Document editor, not chat app  
**Ready**: Ready for production use  

---

For questions or customizations, refer to:
- App.css - Global styling
- ChatNode.jsx - Node component
- Colors and spacing in inline styles
