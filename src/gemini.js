const API_KEY = import.meta.env.VITE_GEMINI_KEY;
const MODEL = "models/gemini-2.0-flash-lite";

let lastCallTime = 0;
const MIN_DELAY = 2000; // 2 seconds

/**
 * Send request to Gemini API with optional multimodal content
 * @param {string} prompt - The text prompt
 * @param {Object} fileData - Optional file data with type, base64/text, and mimeType
 */
export async function askGemini(prompt, fileData = null) {
  const now = Date.now();
  if (now - lastCallTime < MIN_DELAY) {
    return "⏳ Please wait… AI is thinking.";
  }
  lastCallTime = now;

  try {
    const parts = [];
    
    // Add file content if provided
    if (fileData) {
      if (fileData.type === 'image') {
        parts.push({
          inlineData: {
            mimeType: fileData.mimeType || 'image/jpeg',
            data: fileData.base64
          }
        });
      } else if (fileData.type === 'document') {
        // For documents, prepend text to prompt
        const fullPrompt = `Document: ${fileData.filename} (${fileData.format})\n\n${fileData.text}\n\n---\n\n${prompt}`;
        parts.push({ text: fullPrompt });
      }
    } else {
      parts.push({ text: prompt });
    }
    
    // Add text prompt
    if (fileData?.type === 'image') {
      parts.push({ text: prompt });
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1/${MODEL}:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
        }),
      }
    );

    if (!res.ok) {
      if (res.status === 429) {
        return "⏳ Rate limit reached. Please wait a moment before creating more branches.";
      }
      throw new Error(`API error: ${res.status}`);
    }

    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "Unable to generate response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return `Error: ${error.message}`;
  }
}