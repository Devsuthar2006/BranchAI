import React, { useState, useEffect } from "react";
import { Handle, Position } from "reactflow";
import { askGemini } from "./gemini";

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
  const isTyping = typingIndex >= 0;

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

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = { role: "user", text: input };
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
    const reply = await askGemini(prompt);

    setMessages((m) => [...m, { role: "ai", text: reply }]);
    setTypingIndex(0);
  };

  const handleBranchFromText = () => {
    if (data.onBranch && selectedText) {
      data.onBranch(selectedText);
      setShowTextBranch(false);
      setSelectedText("");
    }
  };

  return (
    <div
      style={{
        background: "#0a0a0a",
        border: "1px solid #333",
        color: "#fff",
        padding: "12px",
        borderRadius: "8px",
        width: "420px",
        boxShadow: "none",
        display: "flex",
        flexDirection: "column",
        maxHeight: "90vh",
        overflow: "hidden",
      }}
    >
      <Handle type="target" position={Position.Left} id="target-left" />
      <Handle type="target" position={Position.Right} id="target-right" />
      <Handle type="target" position={Position.Bottom} id="target-bottom" />
      <Handle type="source" position={Position.Left} id="source-left" />
      <Handle type="source" position={Position.Right} id="source-right" />
      <Handle type="source" position={Position.Bottom} id="source-bottom" />

      <button
        onClick={data.onDelete}
        style={{
          position: "absolute",
          top: "6px",
          right: "6px",
          background: "transparent",
          border: "none",
          color: "#555",
          cursor: "pointer",
          fontSize: "16px",
          padding: "2px 4px",
          lineHeight: "1",
          opacity: 0.5,
          transition: "opacity 0.2s",
        }}
        onMouseEnter={(e) => e.target.style.opacity = "1"}
        onMouseLeave={(e) => e.target.style.opacity = "0.5"}
      >
        ×
      </button>

      <div
        style={{
          fontSize: "12px",
          fontWeight: "bold",
          color: "#0ff",
          marginBottom: "12px",
          textTransform: "uppercase",
          letterSpacing: "1px",
        }}
      >
        {data.title}
      </div>

      <div
        style={{
          flex: 1,
          overflowY: "auto",
          marginBottom: "12px",
          paddingRight: "8px",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
        className="nodrag"
      >
        <style>{`
          div::-webkit-scrollbar {
            display: none;
          }
        `}</style>
        {messages.map((m, i) => {
          const isLastMsg = i === messages.length - 1;
          const displayText = isLastMsg && isTyping ? m.text.slice(0, typingIndex) : m.text;
          const isThisTyping = isLastMsg && isTyping;

          return (
            <div
              key={i}
              style={{
                marginBottom: "12px",
                padding: "12px",
                borderRadius: "6px",
                background: m.role === "user" ? "#1a1a1a" : "#0a0a0a",
                borderLeft: `2px solid ${m.role === "user" ? "#555" : "#333"}`,
              }}
            >
              <div
                className="nodrag"
                onMouseUp={m.role === "ai" ? handleTextSelect : undefined}
                style={{
                  color: m.role === "user" ? "#999" : "#ccc",
                  fontSize: "13px",
                  lineHeight: "1.6",
                  userSelect: "text",
                  cursor: m.role === "ai" ? "text" : "default",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}
              >
                {displayText}
                {isThisTyping && (
                  <span
                    style={{
                      animation: "blink 1s infinite",
                      marginLeft: "2px",
                      color: "#0ff",
                    }}
                  >
                    ▌
                  </span>
                )}
              </div>

              {m.role === "ai" && !isThisTyping && (
                <div style={{ marginTop: "8px", display: "flex", gap: "8px", fontSize: "11px" }}>
                  <button
                    onClick={() => data.onBranch(m.text)}
                    style={{
                      background: "transparent",
                      color: "#666",
                      border: "1px solid #444",
                      padding: "4px 8px",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "14px",
                      fontWeight: "400",
                    }}
                  >
                    +
                  </button>
                  <button
                    onClick={() => data.onFocus()}
                    style={{
                      background: "transparent",
                      color: "#555",
                      border: "1px solid #333",
                      padding: "4px 8px",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "12px",
                      fontWeight: "500",
                    }}
                  >
                    ⦿
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {showTextBranch && selectedText && (
          <div
            style={{
              padding: "10px",
              background: "#111",
              border: "1px solid #333",
              borderRadius: "4px",
              fontSize: "11px",
              marginTop: "8px",
            }}
          >
            <div style={{ color: "#666", marginBottom: "6px", fontWeight: "500" }}>
              Branch from: "{selectedText.slice(0, 50)}{selectedText.length > 50 ? "..." : ""}"
            </div>
            <button
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleBranchFromText}
              style={{
                background: "#333",
                color: "#fff",
                border: "1px solid #444",
                padding: "6px 12px",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "11px",
                fontWeight: "500",
              }}
            >
              Create Branch
            </button>
          </div>
        )}
      </div>

      <input
        className="nodrag"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyPress={(e) => e.key === "Enter" && sendMessage()}
        disabled={isTyping}
        placeholder="Type your thoughts..."
        style={{
          width: "100%",
          padding: "10px",
          background: "#000",
          border: "1px solid #333",
          color: "#999",
          borderRadius: "4px",
          fontSize: "13px",
          marginBottom: "8px",
          opacity: isTyping ? 0.5 : 1,
          cursor: isTyping ? "not-allowed" : "text",
          fontFamily: "inherit",
        }}
      />
      <button
        onClick={sendMessage}
        disabled={isTyping || !input.trim()}
        style={{
          width: "100%",
          padding: "10px",
          background: "#333",
          color: "#fff",
          border: "1px solid #444",
          borderRadius: "4px",
          cursor: isTyping || !input.trim() ? "not-allowed" : "pointer",
          fontWeight: "500",
          fontSize: "13px",
          opacity: isTyping || !input.trim() ? 0.5 : 1,
        }}
      >
        {isTyping ? "AI Thinking..." : "Send"}
      </button>

      <style>{`
        @keyframes blink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}