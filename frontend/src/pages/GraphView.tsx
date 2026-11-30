import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import CytoscapeComponent from 'react-cytoscapejs';
import cytoscape, { Core, EventObject } from 'cytoscape';
import {
  Share2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  Info,
  ShieldAlert,
  Server,
  User,
  Globe,
  FileText,
  AlertOctagon,
  Layers,
  X,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import { getGraphData } from '../api/graph';
import { GraphData, GraphNode } from '../types';
import toast from 'react-hot-toast';

export const GraphView: React.FC = () => {
  const { caseId = 'CASE-2024-089' } = useParams<{ caseId: string }>();
  const navigate = useNavigate();

  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [layoutName, setLayoutName] = useState<string>('cose');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const cyRef = useRef<Core | null>(null);

  useEffect(() => {
    setLoading(true);
    getGraphData(caseId)
      .then((data) => {
        setGraphData(data);
        if (data.nodes.length > 0) {
          // Default select the critical attacker or incident node
          const critical = data.nodes.find((n) => n.risk_score >= 0.9) || data.nodes[0];
          setSelectedNode(critical);
        }
      })
      .catch(() => toast.error('Failed to load incident graph'))
      .finally(() => setLoading(false));
  }, [caseId]);

  // Cytoscape elements formatting
  const elements = React.useMemo(() => {
    if (!graphData) return [];

    const filteredNodes =
      typeFilter === 'ALL'
        ? graphData.nodes
        : graphData.nodes.filter((n) => n.type === typeFilter);

    const validNodeIds = new Set(filteredNodes.map((n) => n.id));

    const nodes = filteredNodes.map((n) => ({
      data: {
        id: n.id,
        label: n.label,
        type: n.type,
        risk_score: n.risk_score,
        metadata: n.metadata,
      },
    }));

    const edges = graphData.edges
      .filter((e) => validNodeIds.has(e.source) && validNodeIds.has(e.target))
      .map((e, index) => ({
        data: {
          id: `edge-${index}-${e.source}-${e.target}`,
          source: e.source,
          target: e.target,
          label: e.relationship,
          weight: e.weight || 1,
        },
      }));

    return [...nodes, ...edges];
  }, [graphData, typeFilter]);

  // Cytoscape stylesheet (KhojX Red & Black Defense Scheme)
  const stylesheet: cytoscape.StylesheetStyle[] = [
    {
      selector: 'node',
      style: {
        label: 'data(label)',
        color: '#f1f5f9',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '11px',
        'font-weight': 600,
        'text-valign': 'bottom',
        'text-margin-y': 7,
        'text-background-color': '#050203',
        'text-background-opacity': 0.9,
        'text-background-padding': '3px',
        'text-border-color': '#3a0c12',
        'text-border-width': 1,
        'text-border-opacity': 0.8,
        width: 38,
        height: 38,
        'border-width': 2,
        'transition-property': 'background-color, line-color, target-arrow-color',
        'transition-duration': 0.2,
      },
    },
    // Node types styling
    {
      selector: 'node[type = "IP_ADDRESS"]',
      style: {
        shape: 'ellipse',
        'background-color': '#FF303A',
        'border-color': '#ff6b75',
        'border-width': 3,
        'border-opacity': 0.9,
      },
    },
    {
      selector: 'node[type = "USER"]',
      style: {
        shape: 'round-rectangle',
        'background-color': '#B5121B',
        'border-color': '#ef4444',
        'border-width': 3,
        'border-opacity': 0.9,
      },
    },
    {
      selector: 'node[type = "DEVICE"]',
      style: {
        shape: 'barrel',
        'background-color': '#52080d',
        'border-color': '#991b1b',
        'border-width': 3,
        'border-opacity': 0.9,
      },
    },
    {
      selector: 'node[type = "EVIDENCE"]',
      style: {
        shape: 'diamond',
        'background-color': '#10b981',
        'border-color': '#34d399',
        'border-width': 3,
        'border-opacity': 0.9,
      },
    },
    {
      selector: 'node[type = "INCIDENT"]',
      style: {
        shape: 'hexagon',
        'background-color': '#FF1E2D',
        'border-color': '#ffffff',
        'border-width': 4,
        'border-opacity': 1,
        width: 44,
        height: 44,
      },
    },
    // Selected node highlight
    {
      selector: 'node:selected',
      style: {
        'border-color': '#ffffff',
        'border-width': 4,
        'border-opacity': 1,
      },
    },
    // Edge styles
    {
      selector: 'edge',
      style: {
        width: 2,
        'line-color': '#451019',
        'target-arrow-color': '#FF303A',
        'target-arrow-shape': 'triangle',
        'arrow-scale': 1.2,
        'curve-style': 'bezier',
        label: 'data(label)',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '9px',
        color: '#fca5a5',
        'text-rotation': 'autorotate',
        'text-background-color': '#070204',
        'text-background-opacity': 0.95,
        'text-background-padding': '2px',
        'text-border-color': '#2a0c12',
        'text-border-width': 1,
        'text-border-opacity': 0.7,
      },
    },
  ];

  // Attach tap event listener to cy
  const handleCy = (cy: Core) => {
    cyRef.current = cy;
    cy.on('tap', 'node', (evt: EventObject) => {
      const nodeData = evt.target.data();
      const matchedNode = graphData?.nodes.find((n) => n.id === nodeData.id);
      if (matchedNode) {
        setSelectedNode(matchedNode);
      }
    });
  };

  // Graph Controls
  const handleZoomIn = () => cyRef.current?.zoom(cyRef.current.zoom() * 1.25);
  const handleZoomOut = () => cyRef.current?.zoom(cyRef.current.zoom() * 0.8);
  const handleFit = () => cyRef.current?.fit(undefined, 40);
  const handleResetLayout = () => {
    if (cyRef.current) {
      const layout = cyRef.current.layout({
        name: layoutName,
        animate: true,
        animationDuration: 500,
        padding: 50,
      } as cytoscape.LayoutOptions);
      layout.run();
    }
  };

  // Connected edges for the selected node
  const connectedEdges = React.useMemo(() => {
    if (!selectedNode || !graphData) return [];
    return graphData.edges.filter(
      (e) => e.source === selectedNode.id || e.target === selectedNode.id
    );
  }, [selectedNode, graphData]);

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] space-y-4">
      {/* Top Controls Header */}
      <div className="rounded-2xl bg-[#090508]/85 border border-red-950/80 p-4 shrink-0 flex flex-wrap items-center justify-between gap-3 backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.7)]">
        <div className="flex items-center space-x-3">
          <div className="rounded-xl bg-red-950/80 p-2 text-red-400 border border-red-800/80 shadow-[0_0_15px_rgba(255,48,58,0.25)]">
            <Share2 size={20} />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center space-x-2 font-mono">
              <span>Incident Attack Graph</span>
              <span className="font-mono text-xs text-red-400">#{caseId}</span>
            </h2>
            <p className="text-xs text-slate-400">
              Interactive relationship network connecting threat actors, systems, and evidence
            </p>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Node Type Filter */}
          <div className="flex items-center space-x-1.5 rounded-xl bg-black border border-red-950 px-2.5 py-1">
            <span className="text-[11px] font-mono text-slate-400">Filter:</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-transparent text-xs text-red-300 font-mono focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Nodes ({graphData?.nodes.length || 0})</option>
              <option value="IP_ADDRESS">IP Addresses</option>
              <option value="USER">User Accounts</option>
              <option value="DEVICE">Hosts / Devices</option>
              <option value="EVIDENCE">Evidence Files</option>
              <option value="INCIDENT">Incidents</option>
            </select>
          </div>

          {/* Layout Selector */}
          <div className="flex items-center space-x-1.5 rounded-xl bg-black border border-red-950 px-2.5 py-1">
            <span className="text-[11px] font-mono text-slate-400">Layout:</span>
            <select
              value={layoutName}
              onChange={(e) => {
                setLayoutName(e.target.value);
                if (cyRef.current) {
                  cyRef.current.layout({ name: e.target.value, animate: true, padding: 50 } as cytoscape.LayoutOptions).run();
                }
              }}
              className="bg-transparent text-xs text-red-300 font-mono focus:outline-none cursor-pointer"
            >
              <option value="cose">Force-Directed (Cose)</option>
              <option value="circle">Concentric Circle</option>
              <option value="breadthfirst">Hierarchical Kill Chain</option>
              <option value="grid">Structured Grid</option>
            </select>
          </div>

          {/* Zoom Buttons */}
          <div className="flex items-center rounded-xl bg-black border border-red-950 p-0.5">
            <button
              onClick={handleZoomIn}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-red-950/60 hover:text-white transition cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn size={15} />
            </button>
            <button
              onClick={handleZoomOut}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-red-950/60 hover:text-white transition cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut size={15} />
            </button>
            <button
              onClick={handleFit}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-red-950/60 hover:text-white transition cursor-pointer"
              title="Fit to Screen"
            >
              <Maximize2 size={15} />
            </button>
            <button
              onClick={handleResetLayout}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-red-950/60 hover:text-white transition cursor-pointer"
              title="Rearrange Nodes"
            >
              <RotateCcw size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Canvas and Side Panel Split */}
      <div className="relative flex-1 rounded-2xl border border-red-950/80 overflow-hidden bg-[#050204] flex shadow-[0_10px_35px_rgba(0,0,0,0.85)]">
        {/* Cytoscape Container */}
        <div className="relative flex-1 h-full w-full">
          {/* Subtle cyber background pattern */}
          <div className="absolute inset-0 cyber-grid-pattern opacity-30 pointer-events-none" />

          {/* Cytoscape Component */}
          {elements.length > 0 ? (
            <CytoscapeComponent
              elements={elements}
              stylesheet={stylesheet}
              style={{ width: '100%', height: '100%' }}
              cy={handleCy}
              layout={{
                name: layoutName,
                animate: true,
                animationDuration: 400,
                padding: 60,
              } as cytoscape.LayoutOptions}
              wheelSensitivity={0.3}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-slate-500 font-mono text-xs">
              <p>No nodes match current filter</p>
            </div>
          )}

          {/* Canvas Floating Legend */}
          <div className="absolute bottom-4 left-4 z-10 rounded-xl p-3 border border-red-950 bg-black/90 backdrop-blur-md shadow-2xl hidden sm:block">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2 font-mono">
              Entity Legend
            </span>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-mono">
              <div className="flex items-center space-x-2">
                <span className="h-3 w-3 rounded-full bg-[#FF303A] border border-red-400" />
                <span className="text-slate-300">IP / Domain</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="h-3 w-3 rounded-md bg-[#B5121B] border border-red-600" />
                <span className="text-slate-300">User Account</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="h-3 w-3 rounded-sm bg-[#52080d] border border-red-800" />
                <span className="text-slate-300">Host / Device</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="h-3 w-3 rotate-45 bg-emerald-500 border border-emerald-400" />
                <span className="text-slate-300">Evidence File</span>
              </div>
              <div className="flex items-center space-x-2 col-span-2">
                <span className="h-3 w-3 rounded-sm bg-[#FF1E2D] border border-white" />
                <span className="text-slate-300">Incident Vector</span>
              </div>
            </div>
          </div>
        </div>

        {/* Selected Node Details Drawer (Right Side) */}
        {selectedNode && (
          <div className="w-80 md:w-96 border-l border-red-950 bg-[#090508]/95 backdrop-blur-md p-5 flex flex-col justify-between overflow-y-auto shrink-0 z-20 font-mono">
            <div>
              <div className="flex items-start justify-between border-b border-red-950 pb-3">
                <div className="min-w-0 pr-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-red-400">
                    {selectedNode.type}
                  </span>
                  <h3 className="text-base font-bold text-white font-mono truncate" title={selectedNode.label}>
                    {selectedNode.label}
                  </h3>
                </div>
                <RiskBadge score={selectedNode.risk_score} size="sm" />
              </div>

              {/* Node ID & Risk details */}
              <div className="mt-4 space-y-3">
                <div className="rounded-xl bg-black p-3 border border-red-950">
                  <div className="flex justify-between text-xs font-mono text-slate-400">
                    <span>Node ID:</span>
                    <span className="text-slate-200">{selectedNode.id}</span>
                  </div>
                  <div className="flex justify-between text-xs font-mono text-slate-400 mt-1">
                    <span>Threat Index:</span>
                    <span className="text-red-400 font-bold">
                      {Math.round(selectedNode.risk_score * 100)}% Severity
                    </span>
                  </div>
                </div>

                {/* Metadata Properties */}
                {selectedNode.metadata && Object.keys(selectedNode.metadata).length > 0 && (
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1.5">
                      Extracted Metadata
                    </span>
                    <div className="space-y-1.5 rounded-xl bg-black/70 p-3 border border-red-950 text-xs font-mono">
                      {Object.entries(selectedNode.metadata).map(([k, v]) => (
                        <div key={k} className="flex justify-between items-center text-[11px]">
                          <span className="text-slate-400 capitalize">{k.replace(/_/g, ' ')}:</span>
                          <span className="text-red-300 font-semibold truncate max-w-[170px]">
                            {String(v)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Connected Relationships in Graph */}
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1.5">
                    Graph Relationships ({connectedEdges.length})
                  </span>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {connectedEdges.map((edge, i) => {
                      const isSource = edge.source === selectedNode.id;
                      const partnerId = isSource ? edge.target : edge.source;
                      const partnerNode = graphData?.nodes.find((n) => n.id === partnerId);

                      return (
                        <div
                          key={i}
                          onClick={() => {
                            if (partnerNode) setSelectedNode(partnerNode);
                          }}
                          className="flex items-center justify-between rounded-lg bg-black border border-red-950 p-2 text-xs font-mono cursor-pointer hover:border-red-500/50 hover:bg-red-950/20 transition"
                        >
                          <div className="min-w-0 pr-2">
                            <span className="text-[10px] text-red-400 font-semibold block">
                              {edge.relationship}
                            </span>
                            <span className="text-slate-200 truncate block text-[11px]">
                              {isSource ? `→ ${partnerNode?.label || partnerId}` : `← ${partnerNode?.label || partnerId}`}
                            </span>
                          </div>
                          <ChevronRight size={14} className="text-slate-500 shrink-0" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Action Footer */}
            <div className="mt-4 pt-3 border-t border-red-950 flex items-center justify-between">
              <button
                onClick={() => navigate(`/cases/${caseId}/ai`)}
                className="w-full rounded-xl bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 py-2.5 text-xs font-bold text-white flex items-center justify-center space-x-1.5 transition shadow-lg shadow-red-600/30 cursor-pointer font-mono"
              >
                <span>Ask AI About This Entity</span>
                <ExternalLink size={12} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GraphView;
