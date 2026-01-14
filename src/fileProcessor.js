/**
 * File processor for handling images and documents
 * Supports: PNG, JPG, JPEG, PDF, TXT, DOCX
 */

const SUPPORTED_TYPES = {
  image: ['image/png', 'image/jpeg', 'image/jpg'],
  document: ['application/pdf', 'text/plain', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
};

const SUPPORTED_EXTENSIONS = {
  image: ['png', 'jpg', 'jpeg'],
  document: ['pdf', 'txt', 'docx']
};

/**
 * Check if file is supported
 */
export function isSupportedFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  const type = file.type;
  
  return (
    SUPPORTED_TYPES.image.includes(type) ||
    SUPPORTED_TYPES.document.includes(type) ||
    SUPPORTED_EXTENSIONS.image.includes(ext) ||
    SUPPORTED_EXTENSIONS.document.includes(ext)
  );
}

/**
 * Get file category
 */
export function getFileCategory(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  const type = file.type;
  
  if (SUPPORTED_TYPES.image.includes(type) || SUPPORTED_EXTENSIONS.image.includes(ext)) {
    return 'image';
  }
  if (SUPPORTED_TYPES.document.includes(type) || SUPPORTED_EXTENSIONS.document.includes(ext)) {
    return 'document';
  }
  return null;
}

/**
 * Convert file to Base64
 */
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]); // Remove data:image/png;base64, prefix
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Extract text from PDF (simple implementation)
 */
async function extractTextFromPDF(file) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const text = await extractPDFText(arrayBuffer);
    return text || "[PDF content could not be extracted]";
  } catch (error) {
    console.error("PDF extraction error:", error);
    return "[Error extracting PDF text]";
  }
}

/**
 * Simple PDF text extraction (basic implementation)
 * For production, use pdf.js library
 */
function extractPDFText(arrayBuffer) {
  try {
    const view = new Uint8Array(arrayBuffer);
    let text = "";
    const str = String.fromCharCode.apply(null, view);
    
    // Basic PDF text extraction: look for text streams
    const matches = str.match(/BT[\s\S]*?ET/g) || [];
    matches.forEach(match => {
      const textMatches = match.match(/\((.*?)\)/g) || [];
      textMatches.forEach(m => {
        text += m.slice(1, -1) + " ";
      });
    });
    
    return text.trim() || null;
  } catch (error) {
    return null;
  }
}

/**
 * Extract text from TXT
 */
function extractTextFromTXT(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

/**
 * Extract text from DOCX (simple implementation)
 */
async function extractTextFromDOCX(file) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const text = await extractDOCXText(arrayBuffer);
    return text || "[DOCX content could not be extracted]";
  } catch (error) {
    console.error("DOCX extraction error:", error);
    return "[Error extracting DOCX text]";
  }
}

/**
 * Simple DOCX text extraction
 * DOCX is a ZIP file containing XML, this is a basic implementation
 */
async function extractDOCXText(arrayBuffer) {
  try {
    // DOCX files are ZIP archives. We need to extract document.xml
    // For now, return a simple extraction by searching for text patterns
    const view = new Uint8Array(arrayBuffer);
    const str = String.fromCharCode.apply(null, view);
    
    // Look for text content between XML tags
    const matches = str.match(/<w:t[^>]*>([^<]*)<\/w:t>/g) || [];
    const text = matches
      .map(m => m.replace(/<w:t[^>]*>|<\/w:t>/g, ''))
      .join(" ");
    
    return text.trim() || null;
  } catch (error) {
    return null;
  }
}

/**
 * Process uploaded file and extract content
 */
export async function processFile(file) {
  const category = getFileCategory(file);
  
  if (category === 'image') {
    const base64 = await fileToBase64(file);
    return {
      type: 'image',
      filename: file.name,
      mimeType: file.type || 'image/jpeg',
      base64,
      size: file.size
    };
  }
  
  if (category === 'document') {
    const ext = file.name.split('.').pop().toLowerCase();
    let text = "";
    
    if (ext === 'txt') {
      text = await extractTextFromTXT(file);
    } else if (ext === 'pdf') {
      text = await extractTextFromPDF(file);
    } else if (ext === 'docx') {
      text = await extractTextFromDOCX(file);
    }
    
    return {
      type: 'document',
      filename: file.name,
      format: ext.toUpperCase(),
      text: text || "[Unable to extract text]",
      size: file.size
    };
  }
  
  throw new Error("Unsupported file type");
}

/**
 * Get human-readable file size
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}
