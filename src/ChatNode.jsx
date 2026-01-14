import React, { useState, useEffect, useRef } from "react";
import { Handle, Position } from "reactflow";
import { askGemini } from "./gemini";
import { processFile, isSupportedFile, getFileCategory, formatFileSize } from "./fileProcessor";

export default function ChatNode({ data }) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(() => {
    if (data.parentText) {
      return [];
    }
    return [
      { role: "ai", text: "What would you like to explore about this project?" },
    ];
  });
  const [typingIndex, setTypingIndex] = useState(-1);
  const [selectedText, setSelectedText] = useState("");
  const [showTextBranch, setShowTextBranch] = useState(false);
  const [hasAutoRun, setHasAutoRun] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);
  const contentRef = useRef(null);
  const isTyping = typingIndex >= 0;

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + "px";
    }
  }, [input]);

  // Auto-run AI when node is created from text selection
  useEffect(() => {
    if (data.parentText && !hasAutoRun && messages.length === 0) {
      setHasAutoRun(true);
      
      // Add the selected text as initial context
      const initialMessage = {
        role: "user",
        text: data.parentText,
      };
      setMessages([initialMessage]);

      // Automatically call AI
      const runAI = async () => {
        const context = data.projectMemory
          ? `Project: ${data.projectMemory.title}\nDescription: ${data.projectMemory.description}\n`
          : "";

        const prompt = `${context}\nUser: ${data.parentText}\n\nAI:`;
        const reply = await askGemini(prompt);

        setMessages([initialMessage, { role: "ai", text: reply }]);
        setTypingIndex(0);
      };

      runAI();
    }
  }, [data.parentText, hasAutoRun, messages.length, data.projectMemory]);

  useEffect(() => {
    if (typingIndex < 0) return;

    const lastMsg = messages[messages.length - 1];
    if (!lastMsg || lastMsg.role !== "ai") return;

    if (typingIndex >= lastMsg.text.length) {
      setTypingIndex(-1);
      return;
    }

    const timer = setTimeout(() => setTypingIndex(typingIndex + 1), 30);
    return () => clearTimeout(timer);
  }, [typingIndex, messages]);

  const handleTextSelect = (e) => {
    setTimeout(() => {
      const selection = window.getSelection().toString().trim();
      if (selection.length > 0) {
        setSelectedText(selection);
        setShowTextBranch(true);
      } else {
        setShowTextBranch(false);
      }
    }, 10);
  };

  const handleFileSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError("");

    // Validate file type
    if (!isSupportedFile(file)) {
      setUploadError("❌ Unsupported file type. Use: PNG, JPG, JPEG, PDF, TXT, DOCX");
      return;
    }

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("❌ File too large. Max 10MB.");
      return;
    }

    setIsProcessing(true);
    try {
      const processedFile = await processFile(file);
      setUploadedFile(processedFile);
      setUploadError("");
    } catch (error) {
      console.error("File processing error:", error);
      setUploadError("❌ Error processing file: " + error.message);
      setUploadedFile(null);
    } finally {
      setIsProcessing(false);
      // Reset input
      event.target.value = "";
    }
  };

  const clearUploadedFile = () => {
    setUploadedFile(null);
    setUploadError("");
  };

  const sendMessage = async () => {
    if (!input.trim() && !uploadedFile) return;

    const userMsg = { 
      role: "user", 
      text: input,
      file: uploadedFile ? { type: uploadedFile.type, filename: uploadedFile.filename } : null
    };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");

    const context = data.projectMemory
      ? `Project: ${data.projectMemory.title}\nDescription: ${data.projectMemory.description}\n`
      : "";

    const history = newMessages
      .map((m) => `${m.role === "user" ? "User" : "AI"}: ${m.text}`)
      .join("\n\n");

    const prompt = `${context}\nConversation:\n${history}\n\nAI:`;
    
    setIsProcessing(true);
    try {
      const reply = await askGemini(prompt, uploadedFile);
      setMessages((m) => [...m, { role: "ai", text: reply }]);
      setTypingIndex(0);
      clearUploadedFile();
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages((m) => [...m, { role: "ai", text: "Error: " + error.message }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleBranchFromText = () => {
    if (data.onBranch && selectedText) {
      data.onBranch(selectedText);
      setShowTextBranch(false);
      setSelectedText("");
    }
  };

  return (
    <div style={{ all: "revert" }}>
      <Handle type="target" position={Position.Left} id="target-left" />
      <Handle type="target" position={Position.Right} id="target-right" />
      <Handle type="source" position={Position.Left} id="source-left" />
      <Handle type="source" position={Position.Right} id="source-right" />
      <Handle type="target" position={Position.Bottom} id="target-bottom" />
      <Handle type="source" position={Position.Bottom} id="source-bottom" />

      {/* Document Container */}
      <div
        style={{
          background: "rgba(255, 255, 255, 0.85)",
          backdropFilter: "blur(10px)",
          borderRadius: "16px",
          padding: "32px",
          width: "650px",
          minHeight: "300px",
          maxHeight: "85vh",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.06)",
          border: "1px solid rgba(255, 255, 255, 0.5)",
          display: "flex",
          flexDirection: "column",
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', sans-serif",
          color: "#1a1a1a",
          position: "relative",
        }}
      >
        {/* Delete Button - Minimal */}
        <button
          onClick={data.onDelete}
          style={{
            position: "absolute",
            top: "12px",
            right: "12px",
            background: "transparent",
            border: "none",
            color: "#999",
            cursor: "pointer",
            fontSize: "20px",
            padding: "0",
            width: "24px",
            height: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: 0.6,
            transition: "opacity 0.2s",
            zIndex: 10,
          }}
          onMouseEnter={(e) => e.target.style.opacity = "1"}
          onMouseLeave={(e) => e.target.style.opacity = "0.6"}
          title="Delete this page"
        >
          ✕
        </button>

        {/* File Attachment Icon - Top Right Corner */}


        {/* Document Title */}
        <div
          style={{
            fontSize: "14px",
            fontWeight: "600",
            color: "#888",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            marginBottom: "20px",
            opacity: 0.7,
          }}
        >
          {data.title}
        </div>

        {/* Content Area - Scrollable */}
        <div
          ref={contentRef}
          className="nodrag"
          onMouseUp={handleTextSelect}
          style={{
            flex: 1,
            overflowY: "auto",
            marginBottom: "24px",
            paddingRight: "8px",
            scrollbarWidth: "thin",
            scrollbarColor: "rgba(0,0,0,0.1) transparent",
          }}
        >
          <style>{`
            div[ref="contentRef"]::-webkit-scrollbar {
              width: 6px;
            }
            div[ref="contentRef"]::-webkit-scrollbar-track {
              background: transparent;
            }
            div[ref="contentRef"]::-webkit-scrollbar-thumb {
              background: rgba(0, 0, 0, 0.1);
              border-radius: 3px;
            }
            div[ref="contentRef"]::-webkit-scrollbar-thumb:hover {
              background: rgba(0, 0, 0, 0.2);
            }
          `}</style>

          {/* Messages as Document Paragraphs */}
          {messages.map((m, i) => {
            const isLastMsg = i === messages.length - 1;
            const displayText = isLastMsg && isTyping ? m.text.slice(0, typingIndex) : m.text;
            const isThisTyping = isLastMsg && isTyping;

            return (
              <div key={i} style={{ marginBottom: "20px" }}>
                <p
                  style={{
                    margin: "0 0 12px 0",
                    lineHeight: "1.7",
                    fontSize: "15px",
                    fontWeight: m.role === "user" ? "400" : "400",
                    fontStyle: m.role === "user" ? "italic" : "normal",
                    color: m.role === "user" ? "#666" : "#1a1a1a",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    userSelect: "text",
                  }}
                >
                  {displayText}
                  {isThisTyping && (
                    <span
                      style={{
                        animation: "docBlink 1s infinite",
                        marginLeft: "2px",
                        color: "#666",
                      }}
                    >
                      ▊
                    </span>
                  )}
                </p>

                {/* Inline Branch Action */}
                {m.role === "ai" && !isThisTyping && (
                  <button
                    onClick={() => data.onBranch(m.text)}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "#999",
                      cursor: "pointer",
                      fontSize: "13px",
                      padding: "0",
                      fontStyle: "italic",
                      opacity: 0.6,
                      transition: "opacity 0.2s",
                      marginTop: "8px",
                    }}
                    onMouseEnter={(e) => e.target.style.opacity = "0.9"}
                    onMouseLeave={(e) => e.target.style.opacity = "0.6"}
                  >
                    ↳ expand this idea
                  </button>
                )}
              </div>
            );
          })}

          {/* Inline Branch Selection */}
          {showTextBranch && selectedText && (
            <div
              style={{
                padding: "12px",
                background: "rgba(100, 200, 255, 0.05)",
                border: "1px solid rgba(100, 200, 255, 0.2)",
                borderRadius: "8px",
                marginTop: "16px",
                fontSize: "13px",
              }}
            >
              <div style={{ color: "#666", marginBottom: "8px", fontStyle: "italic" }}>
                Branch from: "{selectedText.slice(0, 60)}{selectedText.length > 60 ? "..." : ""}"
              </div>
              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleBranchFromText}
                style={{
                  background: "rgba(0, 0, 0, 0.04)",
                  color: "#2a2a2a",
                  border: "1px solid rgba(0, 0, 0, 0.1)",
                  padding: "6px 12px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "12px",
                  fontWeight: "500",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "rgba(0, 0, 0, 0.08)";
                  e.target.style.borderColor = "rgba(0, 0, 0, 0.15)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "rgba(0, 0, 0, 0.04)";
                  e.target.style.borderColor = "rgba(0, 0, 0, 0.1)";
                }}
              >
                ↳ Create Branch
              </button>
            </div>
          )}
        </div>

        {/* Error Message */}
        {uploadError && (
          <div
            style={{
              padding: "10px 12px",
              background: "rgba(255, 100, 100, 0.08)",
              border: "1px solid rgba(255, 100, 100, 0.2)",
              borderRadius: "6px",
              color: "#d32f2f",
              fontSize: "12px",
              marginBottom: "12px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>{uploadError}</span>
            <button
              onClick={() => setUploadError("")}
              style={{
                background: "transparent",
                border: "none",
                color: "#d32f2f",
                cursor: "pointer",
                fontSize: "16px",
                padding: "0 4px",
              }}
            >
              ✕
            </button>
          </div>
        )}

        {/* Input Area - Blends Into Document */}
        <div
          style={{
            borderTop: "1px solid rgba(0, 0, 0, 0.08)",
            paddingTop: "16px",
          }}
        >
          <textarea
            ref={textareaRef}
            className="nodrag"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => data.onFocus && data.onFocus()}
            disabled={isTyping || isProcessing}
            placeholder="Write a thought…"
            style={{
              width: "100%",
              minHeight: "44px",
              maxHeight: "200px",
              padding: "0",
              background: "transparent",
              border: "none",
              outline: "none",
              color: "#2a2a2a",
              fontSize: "15px",
              fontFamily: "inherit",
              resize: "none",
              overflow: "auto",
              lineHeight: "1.6",
              opacity: isTyping || isProcessing ? 0.5 : 1,
              cursor: isTyping || isProcessing ? "not-allowed" : "text",
              scrollbarWidth: "thin",
              scrollbarColor: "rgba(0,0,0,0.1) transparent",
            }}
          />

          {/* Hint Text */}
          <div
            style={{
              fontSize: "11px",
              color: "#999",
              marginTop: "8px",
              opacity: 0.6,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>
              Press Enter to submit • Shift+Enter for new line
              {uploadedFile && ` • 📎 ${uploadedFile.filename}`}
            </span>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="nodrag"
              disabled={isTyping || isProcessing}
              style={{
                background: "transparent",
                border: "1px solid rgba(0, 0, 0, 0.1)",
                color: uploadedFile ? "#1976d2" : "#999",
                cursor: isTyping || isProcessing ? "not-allowed" : "pointer",
                fontSize: "18px",
                padding: "4px 8px",
                borderRadius: "4px",
                opacity: isTyping || isProcessing ? 0.5 : 1,
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => !isTyping && !isProcessing && (e.target.style.borderColor = "rgba(0, 0, 0, 0.2)")}
              onMouseLeave={(e) => (e.target.style.borderColor = "rgba(0, 0, 0, 0.1)")}
              title="Attach file (PNG, JPG, PDF, TXT, DOCX)"
            >
              📎
            </button>
          </div>
        </div>

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            if (!file) return;

            setUploadError("");
            if (!isSupportedFile(file)) {
              setUploadError("Unsupported file. Use: PNG, JPG, PDF, TXT, DOCX");
              return;
            }
            if (file.size > 10 * 1024 * 1024) {
              setUploadError("File too large (max 10MB)");
              return;
            }

            setIsProcessing(true);
            try {
              const processedFile = await processFile(file);
              setUploadedFile(processedFile);
              setUploadError("");
            } catch (error) {
              setUploadError("Error processing file");
              setUploadedFile(null);
            } finally {
              setIsProcessing(false);
              event.target.value = "";
            }
          }}
          accept=".png,.jpg,.jpeg,.pdf,.txt,.docx"
          style={{ display: "none" }}
          disabled={isTyping || isProcessing}
        />

        <style>{`
          @keyframes docBlink {
            0%, 49% { opacity: 1; }
            50%, 100% { opacity: 0.3; }
          }
        `}</style>
      </div>
    </div>
  );
}