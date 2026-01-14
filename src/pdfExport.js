// PDF Export Utilities for BranchAI
// Exports canvas as PDF or chat conversations as formatted PDF

/**
 * Export the ReactFlow canvas as a PDF
 * @param {Function} getNodes - Function to get all nodes
 * @param {Function} getEdges - Function to get all edges
 */
export async function exportCanvasToPDF(getNodes, getEdges) {
  try {
    // Dynamically import jsPDF
    const { default: jsPDF } = await import('jspdf');
    const html2canvas = (await import('html2canvas')).default;

    // Find the ReactFlow wrapper element
    const reactFlowElement = document.querySelector('.react-flow');
    if (!reactFlowElement) {
      throw new Error('Canvas element not found');
    }

    // Show a temporary loading message
    const originalContent = reactFlowElement.innerHTML;
    
    // Capture the canvas
    const canvas = await html2canvas(reactFlowElement, {
      backgroundColor: '#ffffff',
      scale: 2, // Higher quality
      logging: false,
      useCORS: true,
    });

    // Create PDF
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
      unit: 'px',
      format: [canvas.width, canvas.height],
    });

    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
    pdf.save(`branchai-canvas-${Date.now()}.pdf`);
    
    return true;
  } catch (error) {
    console.error('PDF export failed:', error);
    alert('Failed to export PDF. Please try again.');
    return false;
  }
}

/**
 * Export all conversations as a formatted text PDF
 * @param {Array} nodes - All nodes with chat history
 */
export async function exportConversationsToPDF(nodes) {
  try {
    const { default: jsPDF } = await import('jspdf');
    
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: 'a4',
    });

    const margin = 40;
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const maxWidth = pageWidth - (margin * 2);
    let yPosition = margin;

    // Title
    pdf.setFontSize(20);
    pdf.setFont(undefined, 'bold');
    pdf.text('BranchAI Conversations', margin, yPosition);
    yPosition += 30;

    // Date
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'normal');
    pdf.setTextColor(100, 100, 100);
    pdf.text(`Exported: ${new Date().toLocaleString()}`, margin, yPosition);
    yPosition += 30;

    // Process each node
    nodes.forEach((node, nodeIndex) => {
      const messages = node.data.messages || [];
      if (messages.length === 0) return;

      // Check if we need a new page
      if (yPosition > pageHeight - 100) {
        pdf.addPage();
        yPosition = margin;
      }

      // Node title
      pdf.setFontSize(14);
      pdf.setFont(undefined, 'bold');
      pdf.setTextColor(0, 0, 0);
      pdf.text(`Thread: ${node.data.title || `Node ${nodeIndex + 1}`}`, margin, yPosition);
      yPosition += 25;

      // Messages
      messages.forEach((msg, msgIndex) => {
        if (yPosition > pageHeight - 80) {
          pdf.addPage();
          yPosition = margin;
        }

        // Message label
        pdf.setFontSize(10);
        pdf.setFont(undefined, 'bold');
        if (msg.from === 'user') {
          pdf.setTextColor(80, 80, 80);
          pdf.text('You:', margin, yPosition);
        } else {
          pdf.setTextColor(100, 100, 200);
          pdf.text('AI:', margin, yPosition);
        }
        yPosition += 15;

        // Message text
        pdf.setFont(undefined, 'normal');
        pdf.setTextColor(0, 0, 0);
        pdf.setFontSize(9);
        
        const lines = pdf.splitTextToSize(msg.text, maxWidth);
        lines.forEach(line => {
          if (yPosition > pageHeight - 60) {
            pdf.addPage();
            yPosition = margin;
          }
          pdf.text(line, margin, yPosition);
          yPosition += 12;
        });

        // File attachment indicator
        if (msg.fileData) {
          pdf.setTextColor(100, 100, 100);
          pdf.setFontSize(8);
          pdf.text(`📎 ${msg.fileData.filename}`, margin, yPosition);
          yPosition += 12;
        }

        yPosition += 10; // Space between messages
      });

      yPosition += 20; // Space between nodes
    });

    pdf.save(`branchai-conversations-${Date.now()}.pdf`);
    return true;
  } catch (error) {
    console.error('Conversation export failed:', error);
    alert('Failed to export conversations. Please try again.');
    return false;
  }
}

/**
 * Show export options dialog
 * @param {Function} onCanvasExport - Callback for canvas export
 * @param {Function} onConversationExport - Callback for conversation export
 */
export function showExportDialog(onCanvasExport, onConversationExport) {
  return {
    type: 'dialog',
    options: [
      { label: '📄 Export Canvas as PDF', action: onCanvasExport },
      { label: '💬 Export Conversations as PDF', action: onConversationExport },
    ],
  };
}
