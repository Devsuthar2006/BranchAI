# File Upload Integration Testing Guide

## Prerequisites
- Ensure `.env` has valid `VITE_GEMINI_KEY`
- App running with `npm run dev`
- Browser DevTools open for debugging

## Test Cases

### Test 1: Upload PNG Image
**Steps:**
1. Click 📎 button
2. Select a PNG image
3. Verify file preview shows
4. Type: "What's in this image?"
5. Click Send

**Expected:**
- ✅ Image converts to Base64
- ✅ File preview shows "🖼️ Image Attached"
- ✅ Send button shows "Processing..." briefly
- ✅ Gemini analyzes image
- ✅ Response shows image analysis

**Debug:**
```javascript
// In browser console
// Check if fileProcessor imported correctly
console.log(fileProcessor)
// Check state
// Should see: { type: 'image', base64: '...', mimeType: 'image/png' }
```

---

### Test 2: Upload JPG Image
**Steps:**
1. Click 📎 button
2. Select JPG image
3. Type: "Describe this photo"
4. Send

**Expected:**
- ✅ Accepted and processed
- ✅ MIME type detected as image/jpeg

---

### Test 3: Upload TXT Document
**Steps:**
1. Click 📎 button
2. Select a .txt file
3. File preview appears
4. Type: "Summarize this text"
5. Send

**Expected:**
- ✅ File preview shows "📄 Document Attached (TXT)"
- ✅ Text extracted and prepended to prompt
- ✅ Gemini receives: "[Document: filename.txt (TXT)]\n\n[file content]\n\n---\n\n[user prompt]"

---

### Test 4: Upload PDF
**Steps:**
1. Click 📎 button
2. Select PDF file
3. Wait for processing
4. Type: "Summarize this document"
5. Send

**Expected:**
- ✅ Processing indicator shows
- ✅ Text extraction attempted
- ✅ File preview shows (PDF)
- ✅ Response based on extracted content

**Note:** PDF extraction is basic; complex PDFs may extract incomplete text

---

### Test 5: Upload DOCX
**Steps:**
1. Click 📎 button
2. Select .docx file
3. Wait for processing
4. Type: "What's the main topic?"
5. Send

**Expected:**
- ✅ Processing completes
- ✅ File preview shows (DOCX)
- ✅ Text extracted from document
- ✅ Gemini analyzes content

---

### Test 6: Error - Unsupported File Type
**Steps:**
1. Click 📎 button
2. Select .doc file
3. Verify error message

**Expected:**
- ✅ Error: "❌ Unsupported file type. Use: PNG, JPG, JPEG, PDF, TXT, DOCX"
- ✅ Error has dismiss button (✕)
- ✅ Click ✕ clears error

---

### Test 7: Error - File Too Large
**Steps:**
1. Create 15MB test file
2. Click 📎 button
3. Select large file
4. Verify error message

**Expected:**
- ✅ Error: "❌ File too large. Max 10MB."
- ✅ File not uploaded

---

### Test 8: Clear File Before Sending
**Steps:**
1. Upload image
2. Click ✕ on file preview
3. Try sending message without file

**Expected:**
- ✅ File preview disappears
- ✅ Can send text-only message
- ✅ Gemini responds normally

---

### Test 9: Backward Compatibility
**Steps:**
1. Send text message WITHOUT uploading file
2. Verify normal operation

**Expected:**
- ✅ Works exactly as before
- ✅ No file processing overhead
- ✅ Gemini API called with text only

---

### Test 10: Multiple Messages with Different Files
**Steps:**
1. Send message with image
2. Wait for response
3. Send message with different document
4. Wait for response
5. Send message without file

**Expected:**
- ✅ Each message uses correct file
- ✅ No file data leakage between messages
- ✅ File cleared after each send

---

### Test 11: File Doesn't Branch
**Steps:**
1. Create chat node with message + image
2. Click + button to create branch
3. Check new node for file

**Expected:**
- ✅ New node starts fresh
- ✅ Image not copied to new node
- ✅ Each node independent

---

### Test 12: Send Button Disabled During Processing
**Steps:**
1. Upload large document
2. Watch during processing
3. Try clicking Send

**Expected:**
- ✅ Send button disabled while processing
- ✅ Shows "Processing..." text
- ✅ Can't send duplicate messages

---

## Debug Commands

### Check File State
```javascript
// In React DevTools, inspect ChatNode component
// Look for state:
// - uploadedFile: null or { type, filename, base64/text, ... }
// - isProcessing: boolean
// - uploadError: string
```

### Test File Processing
```javascript
// In console:
import { processFile, isSupportedFile } from './fileProcessor'
// Get file input element
const input = document.querySelector('input[type="file"]')
// Set up event
input.addEventListener('change', async (e) => {
  const file = e.target.files[0]
  console.log('Supported:', isSupportedFile(file))
  const processed = await processFile(file)
  console.log('Processed:', processed)
})
// Then select file through UI
```

### Test Gemini API
```javascript
// In console:
import { askGemini } from './gemini'
// Test with text only
const response = await askGemini('Hello')
console.log(response)

// Test with image (after uploading)
const response = await askGemini('Analyze', {
  type: 'image',
  base64: 'datahere...',
  mimeType: 'image/png'
})
console.log(response)
```

---

## Performance Benchmarks

Expected timing:
- Image upload + Base64: ~100ms
- TXT extraction: ~50ms
- PDF extraction: ~200-500ms (depends on complexity)
- DOCX extraction: ~100ms
- Gemini API call: ~2000-5000ms
- Total user experience: ~2-6 seconds per message

---

## Known Issues & Workarounds

### PDF Text Extraction Limited
**Issue:** Complex PDFs extract incomplete text
**Workaround:** Use text-based PDFs; consider pdf.js library for production

### DOCX May Miss Formatting
**Issue:** Formatted text, tables, images lost
**Workaround:** Basic implementation; use mammoth.js for better support

### Large Files Slow Processing
**Issue:** Very large files (5-10MB) may take seconds
**Workaround:** Compress files before upload; consider async workers

---

## Browser Compatibility

Tested on:
- ✅ Chrome 120+
- ✅ Safari 17+
- ✅ Firefox 121+
- ✅ Edge 121+

Required APIs:
- FileReader API
- Fetch API
- Base64 encoding

---

## Accessibility Notes

Current implementation:
- 📎 button has title text
- File input has accept attribute
- Error messages have icon + text
- Clear button easily accessible

Improvements for future:
- Keyboard shortcuts (Ctrl+Shift+U for upload)
- Screen reader support for file preview
- ARIA labels on buttons

---

## Cleanup After Testing

Clear browser cache:
```javascript
// Clear all processing state
localStorage.clear()
// Or specific key
localStorage.removeItem('branchai-state')
```

---

## Support & Troubleshooting

### "API error: 400"
- Check file content is valid
- Ensure Base64 encoding is correct
- Verify Gemini API supports file type

### "Processing stuck"
- Refresh page
- Check browser console for errors
- Try smaller file

### "File not recognized"
- Verify extension (.png not .PNG)
- Check MIME type detection
- Try renaming file

---

## Next Steps for Production

1. Integrate pdf.js for better PDF support
2. Add mammoth.js for DOCX parsing
3. Implement file upload history
4. Add drag-and-drop support
5. Backend file storage integration
6. Rate limiting and quota management
7. Virus/malware scanning
8. User analytics on file usage
