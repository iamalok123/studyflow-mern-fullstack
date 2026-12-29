import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Background, ReactFlow, ReactFlowProvider, useReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { buildReactFlowGraph } from './mindmapLayout';
import { BranchNode, CenterNode } from './MindmapNodes';
import MindmapToolbar from './MindmapToolbar';
import { useMindmapExport } from './useMindmapExport';

const nodeTypes = { mindmapCenter: CenterNode, mindmapBranch: BranchNode };

const FIT = { padding: 0.08 };
/** On a phone the whole map would be too small to read, so it opens on the centre instead. */
const OPENING = { ...FIT, minZoom: 0.36 };
const KEY = 'rounded border border-border bg-slate-100 px-1 font-mono';

const Flow: React.FC<{ mindmap: any }> = ({ mindmap }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [collapsedNodeIds, setCollapsedNodeIds] = useState(new Set<string>());
  const { fitView, zoomIn, zoomOut } = useReactFlow();
  const { isExporting, exportAs } = useMindmapExport(mindmap, containerRef);

  const onToggleCollapse = useCallback((nodeId: string) => {
    setCollapsedNodeIds((previous) => {
      const next = new Set(previous);
      if (!next.delete(nodeId)) next.add(nodeId);
      return next;
    });
  }, []);

  const { nodes, edges } = useMemo(() => {
    const graph = buildReactFlowGraph(mindmap, collapsedNodeIds);
    return {
      nodes: graph.nodes.map((node: any) => ({ ...node, data: { ...node.data, onToggleCollapse } })),
      edges: graph.edges,
    };
  }, [mindmap, collapsedNodeIds, onToggleCollapse]);

  // Re-fit when nodes appear or disappear, on first load as well as on expand and collapse.
  useEffect(() => {
    const timeout = setTimeout(() => fitView({ ...OPENING, duration: 800 }), 50);
    return () => clearTimeout(timeout);
  }, [nodes.length, fitView]);

  // A tab opened in the background has no size to fit into, so fit once it is shown.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let wasHidden = false;
    let timeout: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(() => {
      const isHidden = container.clientWidth === 0;
      if (wasHidden && !isHidden) timeout = setTimeout(() => fitView(OPENING), 50);
      wasHidden = isHidden;
    });
    observer.observe(container);
    return () => {
      observer.disconnect();
      clearTimeout(timeout);
    };
  }, [fitView]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest?.('input, textarea, select, [role="dialog"]') || target?.isContentEditable) return;
      // Ctrl and + is the browser's own zoom, and a hidden tab should not react at all.
      if (event.ctrlKey || event.metaKey || event.altKey || !containerRef.current?.clientWidth) return;

      const action = {
        '+': () => zoomIn({ duration: 300 }),
        '=': () => zoomIn({ duration: 300 }),
        '-': () => zoomOut({ duration: 300 }),
        _: () => zoomOut({ duration: 300 }),
        '0': () => fitView({ ...FIT, duration: 500 }),
      }[event.key];
      if (!action) return;
      event.preventDefault();
      action();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fitView, zoomIn, zoomOut]);

  return (
    <div ref={containerRef} className="relative h-full w-full">
      <MindmapToolbar
        isExporting={isExporting}
        onExport={exportAs}
        onFit={() => fitView({ ...FIT, duration: 400 })}
        onZoomIn={() => zoomIn({ duration: 250 })}
        onZoomOut={() => zoomOut({ duration: 250 })}
      />
      <p className="absolute top-3 left-3 z-10 hidden items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 py-1 text-xs font-medium text-slate-600 md:flex">
        <kbd className={KEY}>+</kbd>
        <kbd className={KEY}>-</kbd>
        Zoom
        <kbd className={`${KEY} ml-1`}>0</kbd>
        Fit
      </p>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={OPENING}
        minZoom={0.1}
        maxZoom={2}
        className="bg-background"
      >
        <Background color="color-mix(in oklab, var(--foreground) 18%, transparent)" gap={24} size={2} />
      </ReactFlow>
    </div>
  );
};

interface MindmapCanvasProps {
  mindmap?: any;
  mindmapData?: any;
}

const MindmapCanvas: React.FC<MindmapCanvasProps> = ({ mindmap, mindmapData }) => (
  <div className="relative h-[70dvh] max-h-200 min-h-104 w-full overflow-hidden">
    <ReactFlowProvider>
      <Flow mindmap={mindmap || mindmapData} />
    </ReactFlowProvider>
  </div>
);

export default MindmapCanvas;
