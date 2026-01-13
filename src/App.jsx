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
import { login } from "./firebase";
import { saveCanvas, loadCanvas } from "./cloud";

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
  const [canvasId, setCanvasId] = useState(
    window.location.pathname.replace(/^\//g, "") || null
  );
  const { fitView } = useReactFlow();

  // Initialize Firebase and load canvas
  useEffect(() => {
    // Login and get userId
    login().then(setUserId);

    // Load canvas from cloud if canvasId in URL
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
      const angle = count * (Math.PI / 3);
      const radius = 350;

      const x = parent.position.x + Math.cos(angle) * radius;
      const y = parent.position.y + Math.sin(angle) * radius;
      const id = Date.now().toString();

      // Determine which handles to use based on angle
      let sourceHandle, targetHandle;
      const degrees = (angle * 180) / Math.PI;
      
      if (degrees >= 315 || degrees < 45) {
        // Right side
        sourceHandle = "source-right";
        targetHandle = "target-left";
      } else if (degrees >= 45 && degrees < 135) {
        // Bottom side
        sourceHandle = "source-bottom";
        targetHandle = "target-bottom";
      } else if (degrees >= 135 && degrees < 225) {
        // Left side
        sourceHandle = "source-left";
        targetHandle = "target-right";
      } else {
        // Top-left/Top side (225-315)
        sourceHandle = "source-left";
        targetHandle = "target-right";
      }

      setChildCount((c) => ({ ...c, [parentNodeId]: count + 1 }));

      const newNode = {
        id,
        type: "chat",
        position: { x, y },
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
          sourceHandle,
          targetHandle,
          animated: true,
          style: { stroke: "#555", strokeWidth: 2 },
        },
      ]);
    },
    [nodes, childCount]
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
      alert("✓ Saved! Share this link: " + window.location.href);
    } catch (error) {
      console.error("Error saving to cloud:", error);
      alert("Error saving to cloud");
    }
  }, [canvasId, nodes, edges, childCount, userId]);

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
      {/* Save to Cloud Button */}
      <div style={{ position: "absolute", top: "20px", right: "20px", zIndex: 20 }}>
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
          fontSize: "24px",
          fontWeight: "600",
          color: "#666",
          letterSpacing: "2px",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        BranchAI
      </div>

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
          color="#0a0a0a" 
          gap={40}
          size={2}
          variant="lines"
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
              radial-gradient(circle at 20% 50%, rgba(100, 150, 200, 0.03) 0%, transparent 50%),
              radial-gradient(circle at 80% 80%, rgba(150, 100, 200, 0.03) 0%, transparent 50%),
              linear-gradient(135deg, rgba(15, 15, 15, 0) 0%, rgba(20, 20, 30, 0.1) 100%)
            `,
          }}
        />
        <Controls />
        <MiniMap 
          nodeColor="#333"
          maskColor="rgba(0, 0, 0, 0.6)"
        />
      </ReactFlow>
    </div>
  );
}