import React, { useState, useEffect } from "react";
import { getUserCanvases, createNewCanvas, deleteCanvas } from "./cloud";
import { loginWithGoogle, logout } from "./firebase";

export default function Sidebar({ userId, currentCanvasId, onLoadCanvas, onNewCanvas, profileData, onAuthChange }) {
  const [canvases, setCanvases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (userId && isOpen) {
      loadCanvases();
    }
  }, [userId, isOpen]);

  const loadCanvases = async () => {
    setLoading(true);
    try {
      const data = await getUserCanvases(userId);
      console.log("Sidebar loaded canvases:", data);
      setCanvases(data || []);
    } catch (error) {
      console.error("Error loading canvases:", error);
      setCanvases([]);
    }
    setLoading(false);
  };

  const handleNewCanvas = async () => {
    setLoading(true);
    try {
      const newId = await createNewCanvas(userId, "New Canvas");
      console.log("New canvas created:", newId);
      // Wait a bit for Firestore to sync
      await new Promise(r => setTimeout(r, 500));
      await loadCanvases();
      onNewCanvas(newId);
    } catch (error) {
      console.error("Error creating new canvas:", error);
    }
    setLoading(false);
  };

  const handleLoadCanvas = (canvasId) => {
    console.log("Loading canvas:", canvasId);
    onLoadCanvas(canvasId);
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
    <>
      {/* Hamburger Toggle Button - Only visible when sidebar is closed */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          style={{
            position: "fixed",
            top: "80px",
            left: "20px",
            zIndex: 30,
            background: "rgba(255, 255, 255, 0.85)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(0, 0, 0, 0.1)",
            padding: "10px 12px",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "20px",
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
          ☰
        </button>
      )}

      {/* Overlay */}
      {isOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.3)",
            zIndex: 29,
            backdropFilter: "blur(4px)",
          }}
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: isOpen ? 0 : "-400px",
          width: "360px",
          height: "100vh",
          background: "rgba(255, 255, 255, 0.98)",
          backdropFilter: "blur(20px)",
          borderRight: "1px solid rgba(0, 0, 0, 0.1)",
          zIndex: 31,
          display: "flex",
          flexDirection: "column",
          transition: "left 0.3s ease",
          boxShadow: isOpen ? "0 0 40px rgba(0, 0, 0, 0.1)" : "none",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "24px 20px",
            borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div
            style={{
              fontSize: "24px",
              fontWeight: "800",
              background: "linear-gradient(135deg, #C9A961 0%, #B8956A 100%)",
              backgroundSize: "300% 300%",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              flex: 1,
              minWidth: 0,
            }}
          >
            BranchAI
          </div>
          <button
            onClick={() => setIsOpen(false)}
            style={{
              background: "transparent",
              border: "none",
              fontSize: "18px",
              cursor: "pointer",
              color: "#999",
              width: "32px",
              height: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              marginLeft: "auto",
            }}
          >
            ✕
          </button>
        </div>

        {/* New Canvas Button */}
        <div style={{ padding: "16px" }}>
          <button
            onClick={handleNewCanvas}
            disabled={loading}
            style={{
              width: "100%",
              background: "linear-gradient(135deg, #C9A961 0%, #B8956A 100%)",
              border: "none",
              color: "white",
              padding: "12px 16px",
              borderRadius: "8px",
              cursor: loading ? "wait" : "pointer",
              fontSize: "14px",
              fontWeight: "600",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              if (!loading) e.target.style.transform = "scale(1.02)";
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = "scale(1)";
            }}
          >
            + New Canvas
          </button>
        </div>

        {/* Canvas List */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "0 12px",
          }}
        >
          <div
            style={{
              fontSize: "12px",
              fontWeight: "600",
              color: "#999",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              padding: "12px 8px",
              marginTop: "8px",
            }}
          >
            Your Canvases
          </div>

          {loading && (
            <div style={{ padding: "16px", textAlign: "center", color: "#999", fontSize: "13px" }}>
              Loading...
            </div>
          )}

          {!loading && canvases.length === 0 && (
            <div style={{ padding: "16px", textAlign: "center", color: "#999", fontSize: "13px" }}>
              No canvases yet
            </div>
          )}

          {canvases.map((canvas) => (
            <div
              key={canvas.id}
              onClick={() => {
                handleLoadCanvas(canvas.id);
                setIsOpen(false);
              }}
              style={{
                padding: "12px",
                marginBottom: "6px",
                background: currentCanvasId === canvas.id ? "rgba(201, 169, 97, 0.12)" : "transparent",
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
                e.currentTarget.style.background = "rgba(0, 0, 0, 0.04)";
                e.currentTarget.style.borderColor = "rgba(0, 0, 0, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background =
                  currentCanvasId === canvas.id ? "rgba(201, 169, 97, 0.12)" : "transparent";
                e.currentTarget.style.borderColor =
                  currentCanvasId === canvas.id ? "rgba(201, 169, 97, 0.3)" : "transparent";
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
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
                  {canvas.nodes?.length || 0} nodes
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
                  opacity: 0.5,
                  transition: "opacity 0.2s",
                }}
                onMouseEnter={(e) => (e.target.style.opacity = "1")}
                onMouseLeave={(e) => (e.target.style.opacity = "0.5")}
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div style={{ height: "1px", background: "rgba(0, 0, 0, 0.08)", margin: "8px 0" }} />

        {/* Profile Section */}
        {profileData && (
          <div
            style={{
              padding: "16px",
              borderTop: "1px solid rgba(0, 0, 0, 0.08)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
              }}
            >
              {profileData.photoURL && (
                <img
                  src={profileData.photoURL}
                  alt="Profile"
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: "2px solid #C9A961",
                  }}
                />
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: "600",
                    color: "#333",
                    fontSize: "14px",
                  }}
                >
                  {profileData.displayName || "User"}
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "#999",
                    marginTop: "2px",
                  }}
                >
                  {profileData.email || "user@example.com"}
                </div>
              </div>
            </div>

            {/* Profile Links */}
            <div
              style={{
                display: "flex",
                gap: "12px",
                marginTop: "12px",
              }}
            >
              <a
                href="https://github.com/Devsuthar2006"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  padding: "8px 12px",
                  background: "rgba(0, 0, 0, 0.05)",
                  border: "1px solid rgba(0, 0, 0, 0.1)",
                  borderRadius: "6px",
                  textDecoration: "none",
                  color: "#333",
                  fontSize: "12px",
                  fontWeight: "600",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "rgba(0, 0, 0, 0.08)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "rgba(0, 0, 0, 0.05)";
                }}
              >
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/devilal-suthar-37a310313?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  padding: "8px 12px",
                  background: "rgba(0, 119, 181, 0.08)",
                  border: "1px solid rgba(0, 119, 181, 0.2)",
                  borderRadius: "6px",
                  textDecoration: "none",
                  color: "#0077b5",
                  fontSize: "12px",
                  fontWeight: "600",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "rgba(0, 119, 181, 0.12)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "rgba(0, 119, 181, 0.08)";
                }}
              >
                LinkedIn
              </a>
            </div>
          </div>
        )}

        {/* Authentication Section */}
        {!userId && (
          <div
            style={{
              padding: "16px",
              borderTop: "1px solid rgba(0, 0, 0, 0.08)",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <button
              onClick={async () => {
                const user = await loginWithGoogle();
                if (user && onAuthChange) {
                  onAuthChange(user);
                }
              }}
              style={{
                width: "100%",
                background: "linear-gradient(135deg, #C9A961 0%, #B8956A 100%)",
                border: "none",
                color: "white",
                padding: "12px 16px",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "600",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = "scale(1.02)";
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = "scale(1)";
              }}
            >
              🔐 Sign in with Google
            </button>
          </div>
        )}

        {/* Sign Out Button */}
        {userId && (
          <div
            style={{
              padding: "16px",
              borderTop: "1px solid rgba(0, 0, 0, 0.08)",
            }}
          >
            <button
              onClick={async () => {
                await logout();
                if (onAuthChange) {
                  onAuthChange(null);
                }
              }}
              style={{
                width: "100%",
                background: "rgba(211, 47, 47, 0.08)",
                border: "1px solid rgba(211, 47, 47, 0.2)",
                color: "#d32f2f",
                padding: "12px 16px",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "600",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "rgba(211, 47, 47, 0.12)";
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "rgba(211, 47, 47, 0.08)";
              }}
            >
              ⎋ Sign Out
            </button>
          </div>
        )}
      </div>
    </>
  );
}
