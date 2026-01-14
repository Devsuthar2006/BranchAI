import React, { useState, useCallback, useRef, useEffect } from "react";
import ReactFlow, {
  useNodesState,
  useEdgesState,
  useReactFlow,
  Controls,
  Background,
  MiniMap,
} from "reactflow";
import "reactflow/dist/style.css";
import ChatNode from "./ChatNode";
import Sidebar from "./Sidebar";
import { onAuthChange } from "./firebase";
import { saveCanvas, loadCanvas, createNewCanvas } from "./cloud";
import { exportCanvasToPDF, exportConversationsToPDF } from "./pdfExport";

const nodeTypes = { chat: ChatNode };
const STORAGE_KEY = "branchai-state";

const projectMemory = {
  title: "Solar Startup",
  description: "We are building a startup focused on solar energy solutions.",
};

const defaultNodes = [
  {
    id: "1",
    type: "chat",
    position: { x: 500, y: 300 },
    data: {
      title: "Main Thread",
      projectMemory,
    },
  },
];

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState(defaultNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [childCount, setChildCount] = useState({});
  const [userId, setUserId] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [canvasId, setCanvasId] = useState(
    window.location.pathname.replace(/^\//g, "") || null
  );
  const [shareLink, setShareLink] = useState(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const { fitView } = useReactFlow();

  // Initialize Firebase and load canvas
  useEffect(() => {
    // Listen for auth state changes
    const unsubscribe = onAuthChange((user) => {
      if (user) {
        setUserId(user.uid);
        setProfileData({
          email: user.email || "User",
          displayName: user.displayName || "User",
          photoURL: user.photoURL || null,
        });
      } else {
        setUserId(null);
        setProfileData(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // Load canvas from cloud if canvasId in URL
  useEffect(() => {
    if (canvasId) {
      loadCanvas(canvasId).then((data) => {
        if (data) {
          setNodes(data.nodes || []);
          setEdges(data.edges || []);
          setChildCount(data.childCount || {});
        }
      });
    } else {
      // Otherwise load from localStorage
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const { nodes: savedNodes, edges: savedEdges, childCount: savedCount } = JSON.parse(saved);
          setNodes(savedNodes);
          setEdges(savedEdges);
          setChildCount(savedCount);
        } catch (e) {
          console.warn("Failed to load state from localStorage");
        }
      }
    }
  }, [setNodes, setEdges]);

  // Save to localStorage as backup
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ nodes, edges, childCount }));
  }, [nodes, edges, childCount]);

  const createBranch = useCallback(
    (parentNodeId, parentText) => {
      const parent = nodes.find((n) => n.id === parentNodeId);
      if (!parent) return;

      const count = childCount[parentNodeId] || 0;
      
      // Position nodes to the sides, stacking vertically with proper spacing
      // Node width is 650px, so we need at least 750px horizontal distance to prevent overlap
      const positions = [
        // Right side (preferred) - stack vertically going up
        { x: parent.position.x + 750, y: parent.position.y - 180 * count, sourceHandle: "source-right", targetHandle: "target-left" },
        // Left side (preferred) - stack vertically going down
        { x: parent.position.x - 750, y: parent.position.y + 180 * count, sourceHandle: "source-left", targetHandle: "target-right" },
        // Bottom - stack vertically going down
        { x: parent.position.x, y: parent.position.y + 500 + 180 * count, sourceHandle: "source-bottom", targetHandle: "target-bottom" },
      ];
      
      const positionIndex = count % 3;
      const selectedPosition = positions[positionIndex];
      
      const id = Date.now().toString();

      setChildCount((c) => ({ ...c, [parentNodeId]: count + 1 }));

      const newNode = {
        id,
        type: "chat",
        position: { x: selectedPosition.x, y: selectedPosition.y },
        data: {
          title: "Branch",
          parentText,
          projectMemory,
        },
      };

      setNodes((nds) => [...nds, newNode]);
      setEdges((eds) => [
        ...eds,
        {
          id: `e-${parentNodeId}-${id}`,
          source: parentNodeId,
          target: id,
          sourceHandle: selectedPosition.sourceHandle,
          targetHandle: selectedPosition.targetHandle,
          animated: true,
          style: { stroke: "#555", strokeWidth: 2 },
        },
      ]);
      
      // Focus on new node
      setTimeout(() => {
        fitView({
          nodes: [{ id }],
          duration: 600,
          padding: 0.3,
        });
      }, 100);
    },
    [nodes, childCount, fitView]
  );

  const focusNode = useCallback(
    (nodeId) => {
      const node = nodes.find((n) => n.id === nodeId);
      if (node) {
        fitView({
          nodes: [{ id: nodeId }],
          duration: 800,
          padding: 0.3,
        });
      }
    },
    [nodes, fitView]
  );

  const deleteNode = useCallback(
    (nodeId) => {
      setNodes((nds) => nds.filter((n) => n.id !== nodeId));
      setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
    },
    [setNodes, setEdges]
  );

  const saveToCloud = useCallback(async () => {
    if (!userId) {
      alert("Logging in...");
      return;
    }

    try {
      const id = canvasId || Math.random().toString(36).substring(2, 11);
      setCanvasId(id);

      await saveCanvas(id, { nodes, edges, childCount }, userId);

      window.history.pushState({}, "", "/" + id);
      setShareLink(window.location.href);
    } catch (error) {
      console.error("Error saving to cloud:", error);
      alert("Error saving to cloud");
    }
  }, [canvasId, nodes, edges, childCount, userId]);

  const handleExportCanvas = useCallback(async () => {
    setShowExportMenu(false);
    await exportCanvasToPDF(() => nodes, () => edges);
  }, [nodes, edges]);

  const handleExportConversations = useCallback(async () => {
    setShowExportMenu(false);
    await exportConversationsToPDF(nodes);
  }, [nodes]);

  const startNewMain = useCallback(() => {
    setNodes([
      {
        id: "1",
        type: "chat",
        position: { x: 500, y: 300 },
        data: {
          title: "Main Thread",
          projectMemory,
        },
      },
    ]);
    setEdges([]);
    setChildCount({});
  }, [setNodes, setEdges]);

  const handleLoadCanvas = useCallback((loadingCanvasId) => {
    if (loadingCanvasId !== canvasId) {
      window.history.pushState(null, "", `/canvas/${loadingCanvasId}`);
      setCanvasId(loadingCanvasId);
      
      loadCanvas(loadingCanvasId).then((data) => {
        if (data) {
          setNodes(data.nodes || []);
          setEdges(data.edges || []);
          setChildCount(data.childCount || {});
        }
      });
    }
  }, [canvasId, setNodes, setEdges]);

  const handleNewCanvas = useCallback((newCanvasId) => {
    setCanvasId(newCanvasId);
    window.history.pushState(null, "", `/canvas/${newCanvasId}`);
    startNewMain();
  }, [startNewMain]);

  const nodesWithHandlers = nodes.map((n) => ({
    ...n,
    data: {
      ...n.data,
      onBranch: (text) => createBranch(n.id, text),
      onFocus: () => focusNode(n.id),
      onDelete: () => deleteNode(n.id),
    },
  }));

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      {/* Sidebar Navigation */}
      <Sidebar 
        userId={userId} 
        currentCanvasId={canvasId}
        onLoadCanvas={handleLoadCanvas}
        onNewCanvas={handleNewCanvas}
        profileData={profileData}
        onAuthChange={(user) => {
          if (user) {
            setUserId(user.uid);
            setProfileData({
              email: user.email || "User",
              displayName: user.displayName || "User",
              photoURL: user.photoURL || null,
            });
          } else {
            setUserId(null);
            setProfileData(null);
          }
        }}
      />

      {/* Save to Cloud Button */}
      <div style={{ position: "absolute", top: "20px", right: "20px", zIndex: 20, display: "flex", gap: "10px" }}>
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            style={{
              background: "transparent",
              color: "#666",
              border: "1px solid #444",
              padding: "8px 16px",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: "500",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              e.target.style.borderColor = "#666";
              e.target.style.color = "#999";
            }}
            onMouseLeave={(e) => {
              e.target.style.borderColor = "#444";
              e.target.style.color = "#666";
            }}
          >
            📥 Download
          </button>
          {showExportMenu && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 5px)",
                right: 0,
                background: "rgba(255, 255, 255, 0.95)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(0, 0, 0, 0.1)",
                borderRadius: "8px",
                boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
                padding: "8px",
                minWidth: "220px",
                zIndex: 1000,
              }}
            >
              <button
                onClick={handleExportCanvas}
                style={{
                  width: "100%",
                  background: "transparent",
                  border: "none",
                  padding: "10px 12px",
                  textAlign: "left",
                  cursor: "pointer",
                  fontSize: "13px",
                  borderRadius: "4px",
                  transition: "all 0.2s",
                  color: "#333",
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "rgba(0, 0, 0, 0.05)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "transparent";
                }}
              >
                📄 Export Canvas as PDF
              </button>
              <button
                onClick={handleExportConversations}
                style={{
                  width: "100%",
                  background: "transparent",
                  border: "none",
                  padding: "10px 12px",
                  textAlign: "left",
                  cursor: "pointer",
                  fontSize: "13px",
                  borderRadius: "4px",
                  transition: "all 0.2s",
                  color: "#333",
                  marginTop: "4px",
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "rgba(0, 0, 0, 0.05)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "transparent";
                }}
              >
                💬 Export Conversations as PDF
              </button>
            </div>
          )}
        </div>
        <button
          onClick={saveToCloud}
          style={{
            background: "transparent",
            color: userId ? "#666" : "#444",
            border: `1px solid ${userId ? "#444" : "#333"}`,
            padding: "8px 16px",
            borderRadius: "4px",
            cursor: userId ? "pointer" : "wait",
            fontSize: "12px",
            fontWeight: "500",
            transition: "all 0.2s",
            opacity: userId ? 1 : 0.5,
          }}
          onMouseEnter={(e) => {
            if (userId) {
              e.target.style.borderColor = "#666";
              e.target.style.color = "#999";
            }
          }}
          onMouseLeave={(e) => {
            if (userId) {
              e.target.style.borderColor = "#444";
              e.target.style.color = "#666";
            }
          }}
          disabled={!userId}
        >
          {canvasId ? "💾 Update" : "💾 Save"}
        </button>
      </div>

      {/* Branding */}
      <div
        style={{
          position: "absolute",
          top: "20px",
          left: "20px",
          zIndex: 10,
          fontSize: "28px",
          fontWeight: "700",
          letterSpacing: "2px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          background: "linear-gradient(135deg, #C9A961 0%, #D4AF78 25%, #E8C298 50%, #B8956A 75%, #C9A961 100%)",
          backgroundSize: "300% 300%",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          animation: "gradientShift 8s ease infinite",
        }}
      >
        BranchAI
      </div>
      
      <style>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>

      {/* Empty State */}
      {nodes.length === 0 && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            zIndex: 20,
            textAlign: "center",
            pointerEvents: "auto",
          }}
        >
          <div style={{ fontSize: "32px", color: "#555", marginBottom: "24px" }}>
            No threads yet
          </div>
          <button
            onClick={startNewMain}
            style={{
              background: "transparent",
              color: "#666",
              border: "2px solid #444",
              padding: "12px 24px",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "500",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              e.target.style.borderColor = "#666";
              e.target.style.color = "#999";
            }}
            onMouseLeave={(e) => {
              e.target.style.borderColor = "#444";
              e.target.style.color = "#666";
            }}
          >
            + Start New Main
          </button>
        </div>
      )}

      <ReactFlow
        nodes={nodesWithHandlers}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        connectionMode="loose"
        defaultEdgeOptions={{
          type: "default",
        }}
        fitView
      >
        <Background 
          color="rgba(150, 180, 220, 0.5)" 
          gap={40}
          size={1}
          variant="dots"
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            pointerEvents: "none",
            background: `
              radial-gradient(circle at 5% 10%, rgba(156, 136, 255, 0.28) 0%, transparent 35%),
              radial-gradient(circle at 95% 5%, rgba(72, 169, 166, 0.26) 0%, transparent 38%),
              radial-gradient(circle at 80% 95%, rgba(201, 169, 97, 0.30) 0%, transparent 42%),
              radial-gradient(circle at 10% 85%, rgba(184, 149, 106, 0.27) 0%, transparent 40%),
              radial-gradient(circle at 90% 60%, rgba(163, 177, 138, 0.24) 0%, transparent 38%),
              radial-gradient(circle at 50% 20%, rgba(118, 146, 159, 0.25) 0%, transparent 35%),
              radial-gradient(circle at 35% 65%, rgba(189, 154, 122, 0.22) 0%, transparent 40%),
              radial-gradient(circle at 65% 40%, rgba(136, 149, 173, 0.23) 0%, transparent 36%),
              linear-gradient(45deg, rgba(250, 248, 246, 0.6) 0%, rgba(245, 245, 240, 0.5) 25%, rgba(248, 246, 243, 0.55) 50%, rgba(242, 240, 235, 0.5) 75%, rgba(250, 248, 246, 0.6) 100%)
            `,
          }}
        />
        <Controls />
        <MiniMap 
          nodeColor="#333"
          maskColor="rgba(0, 0, 0, 0.6)"
        />
        
        {/* Share Link Modal */}
        {shareLink && (
          <div
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 100,
              background: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(20px)",
              padding: "32px",
              borderRadius: "16px",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
              pointerEvents: "auto",
              minWidth: "400px",
              maxWidth: "500px",
            }}
          >
            <div
              style={{
                fontSize: "20px",
                fontWeight: "600",
                color: "#333",
                marginBottom: "8px",
                textAlign: "center",
              }}
            >
              ✓ Saved Successfully!
            </div>
            <div
              style={{
                fontSize: "13px",
                color: "#666",
                marginBottom: "20px",
                textAlign: "center",
              }}
            >
              Share this link with anyone
            </div>
            
            {/* Copyable Link */}
            <div
              style={{
                display: "flex",
                gap: "8px",
                alignItems: "center",
                marginBottom: "20px",
              }}
            >
              <input
                readOnly
                value={shareLink}
                onClick={(e) => e.target.select()}
                style={{
                  flex: 1,
                  padding: "12px 16px",
                  background: "rgba(0, 0, 0, 0.03)",
                  border: "1px solid rgba(0, 0, 0, 0.1)",
                  borderRadius: "8px",
                  fontSize: "13px",
                  color: "#333",
                  fontFamily: "monospace",
                  outline: "none",
                }}
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(shareLink);
                  const btn = document.activeElement;
                  btn.textContent = "✓";
                  setTimeout(() => btn.textContent = "Copy", 1000);
                }}
                style={{
                  padding: "12px 20px",
                  background: "linear-gradient(135deg, #C9A961 0%, #B8956A 100%)",
                  border: "none",
                  borderRadius: "8px",
                  color: "white",
                  fontSize: "13px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "transform 0.2s",
                }}
                onMouseEnter={(e) => e.target.style.transform = "scale(1.05)"}
                onMouseLeave={(e) => e.target.style.transform = "scale(1)"}
              >
                Copy
              </button>
            </div>
            
            <button
              onClick={() => setShareLink(null)}
              style={{
                width: "100%",
                padding: "12px",
                background: "transparent",
                border: "1px solid rgba(0, 0, 0, 0.1)",
                borderRadius: "8px",
                color: "#666",
                fontSize: "13px",
                fontWeight: "500",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => e.target.style.background = "rgba(0, 0, 0, 0.03)"}
              onMouseLeave={(e) => e.target.style.background = "transparent"}
            >
              Close
            </button>
          </div>
        )}
        
        {/* About Me Footer */}
        <div
          style={{
            position: "fixed",
            bottom: "16px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 10,
            display: "flex",
            alignItems: "center",
            gap: "12px",
            background: "rgba(255, 255, 255, 0.85)",
            backdropFilter: "blur(10px)",
            padding: "10px 16px",
            borderRadius: "50px",
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.08)",
            pointerEvents: "auto",
          }}
        >
          {/* Profile Photo */}
          <img
            src="/profile.jpeg"
            alt="Devilal Suthar"
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              objectFit: "cover",
              border: "2px solid #C9A961",
            }}
          />
          
          {/* Name */}
          <span
            style={{
              fontSize: "14px",
              fontWeight: "600",
              color: "#333",
              fontFamily: "system-ui, -apple-system, sans-serif",
            }}
          >
            Devilal Suthar
          </span>
          
          {/* Divider */}
          <div
            style={{
              width: "1px",
              height: "20px",
              background: "rgba(0, 0, 0, 0.1)",
            }}
          />
          
          {/* GitHub Link */}
          <a
            href="https://github.com/Devsuthar2006"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              background: "rgba(0, 0, 0, 0.05)",
              transition: "all 0.2s",
              textDecoration: "none",
            }}
            onMouseEnter={(e) => {
              e.target.style.background = "rgba(0, 0, 0, 0.1)";
              e.target.style.transform = "scale(1.1)";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "rgba(0, 0, 0, 0.05)";
              e.target.style.transform = "scale(1)";
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="#333">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
          </a>
          
          {/* LinkedIn Link */}
          <a
            href="https://www.linkedin.com/in/devilal-suthar-37a310313?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              background: "rgba(0, 119, 181, 0.1)",
              transition: "all 0.2s",
              textDecoration: "none",
            }}
            onMouseEnter={(e) => {
              e.target.style.background = "rgba(0, 119, 181, 0.2)";
              e.target.style.transform = "scale(1.1)";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "rgba(0, 119, 181, 0.1)";
              e.target.style.transform = "scale(1)";
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#0077b5">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
          </a>
        </div>
      </ReactFlow>
    </div>
  );
}