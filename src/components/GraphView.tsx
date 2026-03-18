import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { useSupplyChain } from "@/hooks/useSupplyChain";
import { useGraphLayout, type CompanyNodeData } from "@/hooks/useGraphLayout";
import { useAppStore } from "@/lib/store";
import { GroupNode } from "./GroupNode";
import { NodeCard } from "./NodeCard";

const nodeTypes = {
  group: GroupNode,
  company: NodeCard,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any;

export function GraphView() {
  const { data, loading, error } = useSupplyChain();
  const { nodes, edges } = useGraphLayout(data);
  const clearSelection = useAppStore((s) => s.clearSelection);

  if (loading) {
    return <div className="view-message">Loading supply chain data...</div>;
  }
  if (error) {
    return <div className="view-message error">Error: {error}</div>;
  }

  return (
    <div className="graph-view">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onPaneClick={clearSelection}
        fitView
        minZoom={0.1}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#333" gap={20} />
        <Controls />
        <MiniMap
          nodeColor={(n) => {
            if (n.type === "group") return "#444";
            const d = n.data as CompanyNodeData;
            if (d.isChokepoint) return "#ef4444";
            return d.tierColor ?? "#666";
          }}
          style={{ background: "#111" }}
        />
      </ReactFlow>
    </div>
  );
}
