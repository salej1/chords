import React, { useState, useEffect, useRef } from 'react';
import { Info, ZoomIn, ZoomOut, RefreshCcw } from 'lucide-react';

const App = () => {
  const [hoveredNode, setHoveredNode] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [links, setLinks] = useState([]);
  const containerRef = useRef(null);

  // Define Chords and their notes
  const chords = [
    { id: 'C', name: 'C Major', notes: ['C', 'E', 'G'], type: 'major', color: '#3b82f6' },
    { id: 'Dm', name: 'D Minor', notes: ['D', 'F', 'A'], type: 'minor', color: '#ef4444' },
    { id: 'Em', name: 'E Minor', notes: ['E', 'G', 'B'], type: 'minor', color: '#f59e0b' },
    { id: 'F', name: 'F Major', notes: ['F', 'A', 'C'], type: 'major', color: '#10b981' },
    { id: 'G', name: 'G Major', notes: ['G', 'B', 'D'], type: 'major', color: '#8b5cf6' },
    { id: 'Am', name: 'A Minor', notes: ['A', 'C', 'E'], type: 'minor', color: '#ec4899' },
    { id: 'Bdim', name: 'B Dim', notes: ['B', 'D', 'F'], type: 'dim', color: '#64748b' },
  ];

  // Initialize positions in a circle
  useEffect(() => {
    const radius = 180;
    const centerX = 250;
    const centerY = 250;

    const initialNodes = chords.map((chord, i) => {
      const angle = (i / chords.length) * 2 * Math.PI - Math.PI / 2;
      return {
        ...chord,
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
        vx: 0,
        vy: 0
      };
    });

    const initialLinks = [];
    for (let i = 0; i < initialNodes.length; i++) {
      for (let j = i + 1; j < initialNodes.length; j++) {
        const chordA = initialNodes[i];
        const chordB = initialNodes[j];
        const commonNotes = chordA.notes.filter(note => chordB.notes.includes(note));

        if (commonNotes.length > 0) {
          initialLinks.push({
            source: chordA.id,
            target: chordB.id,
            count: commonNotes.length,
            notes: commonNotes
          });
        }
      }
    }

    setNodes(initialNodes);
    setLinks(initialLinks);
  }, []);

  // Simple Force Directed Simulation logic
  useEffect(() => {
    if (nodes.length === 0) return;

    const timer = setInterval(() => {
      setNodes(prevNodes => {
        const newNodes = prevNodes.map(node => ({ ...node, vx: node.vx * 0.9, vy: node.vy * 0.9 }));

        // Repulsion
        for (let i = 0; i < newNodes.length; i++) {
          for (let j = i + 1; j < newNodes.length; j++) {
            const dx = newNodes[i].x - newNodes[j].x;
            const dy = newNodes[i].y - newNodes[j].y;
            const distSq = dx * dx + dy * dy || 1;
            const force = 400 / distSq;
            newNodes[i].vx += (dx / Math.sqrt(distSq)) * force;
            newNodes[i].vy += (dy / Math.sqrt(distSq)) * force;
            newNodes[j].vx -= (dx / Math.sqrt(distSq)) * force;
            newNodes[j].vy -= (dy / Math.sqrt(distSq)) * force;
          }
        }

        // Attraction to links
        links.forEach(link => {
          const source = newNodes.find(n => n.id === link.source);
          const target = newNodes.find(n => n.id === link.target);
          if (!source || !target) return;

          const dx = target.x - source.x;
          const dy = target.y - source.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const strength = link.count === 2 ? 0.02 : 0.005;
          const targetDist = link.count === 2 ? 100 : 200;
          const force = (dist - targetDist) * strength;

          source.vx += (dx / dist) * force;
          source.vy += (dy / dist) * force;
          target.vx -= (dx / dist) * force;
          target.vy -= (dy / dist) * force;
        });

        // Center gravity
        newNodes.forEach(node => {
          node.vx += (250 - node.x) * 0.01;
          node.vy += (250 - node.y) * 0.01;
          node.x += node.vx;
          node.y += node.vy;
        });

        return newNodes;
      });
    }, 30);

    return () => clearInterval(timer);
  }, [links]);

  const resetPositions = () => {
    const radius = 180;
    const centerX = 250;
    const centerY = 250;
    setNodes(prev => prev.map((node, i) => {
      const angle = (i / prev.length) * 2 * Math.PI - Math.PI / 2;
      return {
        ...node,
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
        vx: 0,
        vy: 0
      };
    }));
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-4 font-sans text-slate-800">
      <div className="max-w-3xl w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 bg-white">
          <div className="flex justify-between items-center mb-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">C Major Chord Network</h1>
            <button
              onClick={resetPositions}
              className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              title="Reset View"
            >
              <RefreshCcw size={20} className="text-slate-500" />
            </button>
          </div>
          <p className="text-slate-500 text-sm leading-relaxed">
            Visualizing harmonic relationships based on shared notes.
            Thick solid lines = 2 shared notes. Thin dashed lines = 1 shared note.
          </p>
        </div>

        {/* Legend */}
        <div className="px-6 py-2 bg-slate-50 flex gap-4 text-xs font-medium border-b border-slate-100">
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-0.5 bg-slate-800"></div>
            <span>Strong (2 Notes)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-0.5 border-t border-dashed border-slate-400"></div>
            <span>Mild (1 Note)</span>
          </div>
        </div>

        {/* Visualization Area */}
        <div className="relative aspect-square overflow-hidden bg-white touch-none" ref={containerRef}>
          <svg viewBox="0 0 500 500" className="w-full h-full cursor-grab active:cursor-grabbing">
            {/* Links */}
            {links.map((link, idx) => {
              const source = nodes.find(n => n.id === link.source);
              const target = nodes.find(n => n.id === link.target);
              if (!source || !target) return null;

              const isHighlighted = hoveredNode && (link.source === hoveredNode || link.target === hoveredNode);
              const isStrong = link.count === 2;

              return (
                <line
                  key={`${link.source}-${link.target}`}
                  x1={source.x}
                  y1={source.y}
                  x2={target.x}
                  y2={target.y}
                  stroke={isHighlighted ? "#1e293b" : "#cbd5e1"}
                  strokeWidth={isStrong ? 3 : 1}
                  strokeDasharray={isStrong ? "0" : "4 2"}
                  opacity={hoveredNode ? (isHighlighted ? 1 : 0.2) : 0.6}
                  className="transition-all duration-300"
                />
              );
            })}

            {/* Nodes */}
            {nodes.map((node) => (
              <g
                key={node.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={22}
                  fill="white"
                  stroke={node.color}
                  strokeWidth={hoveredNode === node.id ? 4 : 2}
                  className="transition-all duration-200"
                />
                <text
                  x={node.x}
                  y={node.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="font-bold text-sm select-none"
                  fill={node.color}
                >
                  {node.id}
                </text>
              </g>
            ))}
          </svg>

          {/* Info Card Overlay */}
          <div className="absolute bottom-4 left-4 right-4 pointer-events-none">
            {hoveredNode ? (
              <div className="bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-lg border border-slate-200 animate-in fade-in slide-in-from-bottom-2 duration-200 pointer-events-auto">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white shadow-sm"
                    style={{ backgroundColor: nodes.find(n => n.id === hoveredNode).color }}
                  >
                    {hoveredNode}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{nodes.find(n => n.id === hoveredNode).name}</h3>
                    <div className="flex gap-2 mt-1">
                      {nodes.find(n => n.id === hoveredNode).notes.map(note => (
                        <span key={note} className="px-2 py-0.5 bg-slate-100 text-[10px] rounded font-mono border border-slate-200 text-slate-600">
                          {note}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-900/5 text-slate-500 text-xs text-center py-2 italic">
                Hover over a chord to see shared notes
              </div>
            )}
          </div>
        </div>

        {/* Footer info */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500 leading-tight">
          <p><strong>Theory:</strong> Chords sharing 2 notes (Strong) are diatonic 3rds apart. These chords can often substitute for one another. Chords sharing 1 note (Mild) are diatonic 5ths apart, providing a structural pivot point.</p>
        </div>
      </div>
    </div>
  );
};

export default App;
