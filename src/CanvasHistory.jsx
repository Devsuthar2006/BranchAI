import React, { useState, useEffect } from "react";
import { getUserCanvases, createNewCanvas, deleteCanvas } from "./cloud";

export default function CanvasHistory({ userId, currentCanvasId, onLoadCanvas, onNewCanvas }) {
  const [canvases, setCanvases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (userId) {
      loadCanvases();
    }
  }, [userId]);

  const loadCanvases = async () => {
    setLoading(true);
    const data = await getUserCanvases(userId);
    setCanvases(data);
    setLoading(false);
  };

  const handleNewCanvas = async () => {
    setLoading(true);
    const newId = await createNewCanvas(userId, "New Canvas");
    await loadCanvases();
    onNewCanvas(newId);
    setShowHistory(false);
    setLoading(false);
  };

  const handleLoadCanvas = (canvasId) => {
    onLoadCanvas(canvasId);
    setShowHistory(false);
  };

  const handleDeleteCanvas = async (e, canvasId) => {
    e.stopPropagation();
    if (window.confirm("Delete this canvas? This cannot be undone.")) {
      setLoading(true);
      await deleteCanvas(canvasId, userId);
      await loadCanvases();
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        top: "20px",
        left: "20px",
        zIndex: 25,
      }}
    >
      {/* History Toggle Button */}
      <button
        onClick={() => setShowHistory(!showHistory)}
        style={{
          background: "rgba(255, 255, 255, 0.85)",
          backdropFilter: "blur(10px)",
          border: "1px solid rgba(0, 0, 0, 0.1)",
          padding: "10px 16px",
          borderRadius: "8px",
          cursor: "pointer",
          fontSize: "13px",
          fontWeight: "600",
          color: "#333",
          transition: "all 0.2s",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
        }}
        onMouseEnter={(e) => {
          e.target.style.background = "rgba(255, 255, 255, 0.95)";
          e.target.style.boxShadow = "0 4px 16px rgba(0, 0, 0, 0.1)";
        }}
        onMouseLeave={(e) => {
          e.target.style.background = "rgba(255, 255, 255, 0.85)";
          e.target.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.05)";
        }}
      >
        📚 Canvas History
      </button>

      {/* History Sidebar */}
      {showHistory && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.5)",
            zIndex: 24,
            backdropFilter: "blur(5px)",
          }}
          onClick={() => setShowHistory(false)}
        />
      )}

      {showHistory && (
        <div
          style={{
            position: "fixed",
            top: "60px",
            left: "20px",
            width: "320px",
            maxHeight: "calc(100vh - 100px)",
            background: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(0, 0, 0, 0.1)",
            borderRadius: "12px",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.15)",
            zIndex: 26,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div
            style={{
              padding: "16px",
              borderBottom: "1px solid rgba(0, 0, 0, 0.05)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ fontSize: "14px", fontWeight: "700", color: "#333" }}>
              Your Canvases
            </div>
            <button
              onClick={handleNewCanvas}
              disabled={loading}
              style={{
                background: "linear-gradient(135deg, #C9A961 0%, #B8956A 100%)",
                border: "none",
                color: "white",
                padding: "6px 12px",
                borderRadius: "6px",
                cursor: loading ? "wait" : "pointer",
                fontSize: "12px",
                fontWeight: "600",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                if (!loading) e.target.style.transform = "scale(1.05)";
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = "scale(1)";
              }}
            >
              + New
            </button>
          </div>

          {/* Canvas List */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "8px",
            }}
          >
            {loading && (
              <div style={{ padding: "16px", textAlign: "center", color: "#999" }}>
                Loading...
              </div>
            )}

            {!loading && canvases.length === 0 && (
              <div style={{ padding: "16px", textAlign: "center", color: "#999", fontSize: "13px" }}>
                No canvases yet. Create one to get started.
              </div>
            )}

            {canvases.map((canvas) => (
              <div
                key={canvas.id}
                onClick={() => handleLoadCanvas(canvas.id)}
                style={{
                  padding: "12px",
                  marginBottom: "8px",
                  background: currentCanvasId === canvas.id ? "rgba(201, 169, 97, 0.1)" : "transparent",
                  border: currentCanvasId === canvas.id ? "1px solid rgba(201, 169, 97, 0.3)" : "1px solid transparent",
                  borderRadius: "8px",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: "13px",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(0, 0, 0, 0.03)";
                  e.currentTarget.style.borderColor = "rgba(0, 0, 0, 0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = currentCanvasId === canvas.id ? "rgba(201, 169, 97, 0.1)" : "transparent";
                  e.currentTarget.style.borderColor = currentCanvasId === canvas.id ? "rgba(201, 169, 97, 0.3)" : "transparent";
                }}
              >
                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      fontWeight: "600",
                      color: "#333",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {canvas.title || "Untitled Canvas"}
                  </div>
                  <div
                    style={{
                      fontSize: "11px",
                      color: "#999",
                      marginTop: "4px",
                    }}
                  >
                    {canvas.nodes?.length || 0} nodes • {new Date(canvas.updatedAt).toLocaleDateString()}
                  </div>
                </div>
                <button
                  onClick={(e) => handleDeleteCanvas(e, canvas.id)}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#d32f2f",
                    cursor: "pointer",
                    fontSize: "16px",
                    padding: "4px 8px",
                    marginLeft: "8px",
                    opacity: 0.6,
                    transition: "opacity 0.2s",
                  }}
                  onMouseEnter={(e) => (e.target.style.opacity = "1")}
                  onMouseLeave={(e) => (e.target.style.opacity = "0.6")}
                  title="Delete canvas"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
